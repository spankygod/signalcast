## VPS Provisioning & Worker Deployment Plan

> Scope: Python/FastAPI service that ingests markets, runs embeddings/clustering, and serves the live feed WebSocket from a DigitalOcean droplet. Frontend instructions live in `PLAN.md`.

---

### 0. Goals & Constraints
- Poll Polymarket + Kalshi every 5 seconds (extendable to more sources).
- Normalize + store markets/contracts in Neon/Postgres (raw JSONB retained for audits).
- Generate embeddings via the z-ai SDK, cluster markets with pgvector, and compute aggregated probabilities/liquidity.
- Broadcast authenticated live-feed updates over WebSockets; tokens remain valid for 1 hour.
- Run reliably on a $5 DigitalOcean droplet managed by systemd, with easy scale-out if traffic grows.

---

### 1. Architecture Overview
1. **Pollers** (per source) pull incremental updates, respecting rate limits/backoff.
2. **Normalizer/Upserter** validates payloads with pydantic and performs SQL upserts (including raw payload + timestamps).
3. **Embedding Queue** batches titles/descriptions through the z-ai SDK; vectors live in `vector_embedding`.
4. **Clustering Engine** runs pgvector similarity queries, merges/creates clusters, and recalculates weighted probabilities + liquidity/disagreement metrics.
5. **Broadcaster** emits compact JSON messages to WebSocket clients, maintaining a ring buffer for replay.
6. **Neon/Postgres** is the single source of truth shared with the Next.js frontend.

---

### 2. Application Modules & Layout
```
/opt/signalcast-worker
├── app/
│   ├── main.py              # FastAPI entrypoint, routes, WebSocket handler
│   ├── config.py            # env settings
│   ├── deps/pg.py           # async Postgres connection helpers
│   ├── pollers/
│   │   ├── polymarket.py
│   │   └── kalshi.py
│   ├── normalizers/
│   ├── embeddings/service.py
│   ├── clusters/service.py
│   ├── broadcast/manager.py
│   ├── auth/jwt.py
│   └── tasks/runner.py      # orchestrates polling/background loops
├── pyproject.toml / uv.lock
├── README.md
└── scripts/
    └── drizzle_migrate.py   # optional helper for DB migrations
/etc/market-worker.env       # env vars loaded by systemd
```

---

### 3. Data Flow Details
1. **Polling**
   - Async HTTP clients (httpx) fetch updates every 5 s.
   - Maintain per-source cursor (`updated_at` or paging token). Apply exponential backoff on HTTP errors or rate limits.
2. **Normalization & Persistence**
   - Raw payload parsed via pydantic models.
   - Upsert into `market`, `contract`, `price_snapshot` using `INSERT ... ON CONFLICT`.
   - Store `raw_payload` (JSONB) + `updated_at` for audit/backfills.
3. **Embedding Pipeline**
   - Queue `(market_id, text_blob)` tasks whenever title/question changes.
   - Batch ~16 entries per z-ai call, retry with jitter on failure.
   - Save to `vector_embedding` table with `vector(1536)` column + model metadata.
4. **Clustering**
   - Query pgvector for cosine neighbors (`ORDER BY embedding <#> $1 LIMIT 20`).
   - Merge into existing cluster if similarity ≥ 0.83; otherwise create `topic-{ulid}` cluster.
   - Aggregated probability = Σ(sim_weight * yes_price) / Σ(sim_weight * (yes_price + no_price)).
   - Track liquidity score (sum of liquidity metrics) and disagreement score (stddev of prices) for UI badges.
5. **Broadcasting**
   - Build payload `{type:"market_update", clusterId, title, sources, yes, no, lastUpdated}`.
   - `broadcast/manager.py` keeps active connections + ring buffers (last 50 messages) for replay on reconnect.
   - Drop clients that lag or fail heartbeat.

---

### 4. Auth & Security
- WebSocket endpoint `/live` requires `Authorization: Bearer <jwt>`. Tokens issued by Next.js, signed with shared `JWT_SIGNING_KEY`, and expire after 1 hour.
- `/health` returns `{status:"ok", uptime, version}` for monitoring.
- Never log wallet addresses, signatures, or JWTs. Log market IDs + error context only.
- Secrets stored in `/etc/market-worker.env` with `chmod 600`; only `signalcast` user + root can read.

---

### 5. Droplet Provisioning
1. **Create Droplet**
   - DigitalOcean Basic ($5/mo), 1 vCPU, 1 GB RAM, 25 GB SSD, Ubuntu 22.04 LTS.
   - Region closest to target users (default NYC).
   - Upload SSH key; disable password auth.
   - Enable DO monitoring for CPU alerts.
2. **DNS (optional)**
   - Point `worker.signalcast.app` (A record) to droplet IP or assign a floating IP.

---

### 6. Base System Setup
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y build-essential git curl ufw python3.11 python3.11-venv python3-pip postgresql-client
sudo adduser --disabled-password --gecos "" signalcast
sudo usermod -aG sudo signalcast
```
Firewall:
```bash
sudo ufw allow OpenSSH
sudo ufw allow 8000/tcp   # FastAPI
sudo ufw enable
```
(Optional) `fail2ban` for SSH protection.

---

### 7. Environment Variables (`/etc/market-worker.env`)
```
DATABASE_URL=postgresql://...
ZAI_API_KEY=...
JWT_SIGNING_KEY=...
POLL_INTERVAL_SECONDS=5
LOG_LEVEL=info
LIVE_FEED_PORT=8000
EMBED_BATCH_SIZE=16
```
Keep this file outside git; load it via systemd’s `EnvironmentFile`.

---

### 8. Systemd Service
`/etc/systemd/system/market-worker.service`:
```
[Unit]
Description=SignalCast Ingestion & Live Feed Worker
After=network.target

[Service]
User=signalcast
WorkingDirectory=/opt/signalcast-worker
EnvironmentFile=/etc/market-worker.env
ExecStart=/usr/bin/uvicorn app.main:app --host 0.0.0.0 --port ${LIVE_FEED_PORT}
Restart=always
RestartSec=5
StandardOutput=append:/var/log/market-worker.log
StandardError=append:/var/log/market-worker.log

[Install]
WantedBy=multi-user.target
```
Enable:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now market-worker
```

---

### 9. Deployment Workflow
1. Push code to main branch.
2. `ssh signalcast@droplet` (or use CI to run these steps).
3. `cd /opt/signalcast-worker && git pull`.
4. `uv pip install -r requirements.txt` (or `poetry install`) if deps changed.
5. Run DB migrations if needed (Drizzle SQL via scripts).
6. `sudo systemctl restart market-worker`.
7. Tail logs: `sudo journalctl -u market-worker -f` or `tail -f /var/log/market-worker.log`.

Automate with a simple deploy script or GitHub Actions SSH workflow when ready.

---

### 10. Health, Monitoring & Metrics
- `GET /health` for uptime checks (monitor via UptimeRobot every minute).
- Optional `GET /metrics` (Prometheus format) exposing:
  - polling latency, queue depth, embedding duration, WebSocket connection count.
- Enable DO alerts: CPU > 80% for 15 min, RAM > 80%.
- Consider shipping logs to Papertrail/Vector if disk usage becomes an issue.

---

### 11. Backup & Recovery
- Code is in git—reclone if droplet dies.
- Neon handles DB backups (confirm retention policy).
- Backup `/etc/market-worker.env` + any SSL certificates to a secure vault.
- Disaster recovery steps:
  1. Provision fresh droplet.
  2. Repeat Sections 6–8 (system setup, env, systemd).
  3. Deploy code + restart service.

---

### 12. Troubleshooting Cheatsheet
| Symptom | Action |
| --- | --- |
| Service down | `systemctl status market-worker` |
| Health endpoint failing | check `/var/log/market-worker.log` |
| DB connection errors | verify `DATABASE_URL`, Neon IP allowlist, TLS requirements |
| WebSocket rejects clients | ensure `JWT_SIGNING_KEY` matches Vercel, token age < 1 h |
| Polling rate off | confirm `POLL_INTERVAL_SECONDS`, inspect `ps aux | grep uvicorn` |
| High CPU | inspect embedding batch size and queue depth |

---

### 13. Future Scaling Notes
- If 1 droplet isn’t enough, deploy multiple workers (per source or sharded) and use a load balancer for WebSockets.
- Consider Redis/Upstash for coordinating queues if concurrency increases.
- Add Redis pub/sub later if >500 concurrent WebSocket clients need fan-out.

---

Follow this plan whenever provisioning, rebuilding, or updating the worker infrastructure. Keep it in sync with the frontend plan and `TASKLIST.md`.
