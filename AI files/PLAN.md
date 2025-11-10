## SignalCast Frontend Plan (Next.js on Vercel)

> Scope: Everything that runs on Vercel—Next.js App Router, wallet auth, REST APIs, server actions, and UI.  
> Backend ingestion/worker details live in `PLAN_VPS.md`.

---

### 0. Goals & Constraints
- Trader-centric dashboard that clusters equivalent markets from multiple sources (data already prepared by the worker).
- Live activity feed UI that consumes the worker’s authenticated WebSocket.
- Wallet-only users (MetaMask). Signing a nonce creates a session and yields a 1-hour WebSocket token.
- Frontend remains stateless aside from DB writes for sessions/saved views; all heavy processing happens off Vercel.

---

### 1. Component Map (Frontend Responsibilities)
| Piece | Responsibility |
| --- | --- |
| Next.js App | Routing, UI, filters, saved views, issuing auth tokens |
| Drizzle + Neon | Data access layer for clusters, sessions, saved views |
| External Worker (`PLAN_VPS.md`) | Supplies normalized data + WebSocket feed |

---

### 2. Data Access & Schema Usage
- Drizzle schema (shared with worker) defines:
  - `market`, `contract`, `price_snapshot`, `cluster`, `cluster_member`, `vector_embedding`.
  - `user_profile`, `wallet_session`, `saved_view`.
  - Future tables: `sentiment_snapshot`, `alert_subscription`.
- Frontend tasks:
  - Aggregation queries joining clusters → cluster_members → markets/contracts for table/grid rendering.
  - CRUD on `wallet_session` + `saved_view`.
  - Read-only access to historical snapshots for charts.
- Keep `DATABASE_URL` in Vercel env; use a shared Drizzle client for server components/API routes.

---

### 3. Auth & Session Flow
1. User clicks “Connect Wallet” (wagmi + RainbowKit).
2. `POST /api/auth/nonce` returns `{ nonce, nonceId }` stored in `wallet_session`.
3. User signs the nonce; `POST /api/auth/verify` verifies signature, persists session metadata, sets HTTP-only cookie, and returns `{ websocketToken, expiresAt }`.
4. `/api/auth/refresh` can mint a new WebSocket token (1-hour TTL) if the session is still valid.
5. Frontend passes the token to the worker WebSocket as `Authorization: Bearer <jwt>`.

---

### 4. API Routes & Server Logic
- `/api/auth/nonce`, `/api/auth/verify`, `/api/auth/refresh`.
- `/api/clusters`: accepts query params (sources, expiry ranges, liquidity thresholds, tags) and returns aggregated cluster data plus pagination info.
- `/api/saved-views`: CRUD operations for user presets.
- `/api/user/preferences` (placeholder for alerts/sentiment toggles).
- Implement using Next.js Route Handlers (App Router). Shared validation with Zod or similar.

---

### 5. UI & Interaction Design
- **Top Navigation**: wallet state, filters, saved views, manual live-feed reconnect.
- **Collections Grid**: cards styled like Blur/Opensea (shadcn cards/tables) showing aggregated probability, source badges, liquidity, last update time.
- **Cluster Drawer**: slide-over with per-source odds, price charts (Recharts), resolution info, contract links.
- **Live Feed Panel**: side drawer or docked widget that streams updates; includes token expiry indicator and reconnect button.
- **Saved Views Modal**: create/update/delete filter presets.
- Dark-first theme using shadcn + Tailwind; include loading skeletons and error banners with retry actions.

---

### 6. Live Feed Integration
- Client component opens WebSocket to worker URL (env `LIVE_FEED_URL`).
- Attach `Authorization: Bearer <jwt>` header/query param.
- Handle events:
  - `market_update` (cluster/card updates)
  - `status` (heartbeat/error)
- On close or token expiry, show manual reconnect control that requests `/api/auth/refresh`.
- Do not write live feed data to DB—frontend state only.

---

### 7. Testing & Quality Gates (Frontend)
- React Testing Library: saved-view modal logic, live-feed reconnect UI, auth form edge cases.
- Playwright smoke tests: connect wallet (mocked), load dashboard, open cluster drawer, view live feed.
- TypeScript `strict` and lint checks must pass (but do not run `npm run dev/lint/build` unless instructed—see `RULES.md`).
- Document tests/commands per task completion.

---

### 8. Deployment & Ops
- Vercel project env vars:
  - `DATABASE_URL`
  - `NEXTAUTH_SECRET` or custom session secret
  - `JWT_SIGNING_KEY` (shared with worker)
  - `LIVE_FEED_URL`
  - Optional: `WALLET_SESSION_TTL_MINUTES`, feature flags.
- Monitoring via Vercel Analytics or Sentry (optional). Frontend should surface worker outages (e.g., banner when WebSocket offline).

---

### 9. Milestones (Frontend Only)
1. **M1**: Drizzle schema + Neon connectivity verified from Next.js; basic layout scaffolding.
2. **M2**: Wallet auth API routes + session storage; nav with wallet state.
3. **M3**: `/api/clusters` + dashboard grid + drawer.
4. **M4**: Live feed panel connected to worker WebSocket with manual reconnect.
5. **M5**: Saved views, tests, polish (loading/error states), documentation updates.

---

### 10. Future Enhancements (Frontend)
- Sentiment overlays once backend supplies metrics.
- Alerts/notifications UI tied to future alert engine.
- Advanced analytics pages (arbitrage detector, spread history).
- Public status indicator fed by worker health endpoint.

---

### 11. Open Questions
1. Should we cache `/api/clusters` responses (Edge cache) or rely on DB only?
2. Do we need multi-language/localization support in the UI?
3. How should we surface worker downtime (banner vs. modal)?

Document answers here as they arrive. Backend-specific items belong in `PLAN_VPS.md`.
