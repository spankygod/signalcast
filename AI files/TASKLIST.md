## SignalCast TASKLIST

This checklist maps `PLAN.md` (frontend) and `PLAN_VPS.md` (worker) into concrete, AI-friendly tasks. Always cite the relevant plan section before coding.

---

### 0. How to Work These Tasks
1. Pick the next unchecked task.
2. Restate the task + plan reference in your worklog.
3. If anything is unclear, stop and log it under Questions.
4. After finishing, record files touched, commands/tests run, and TODOs.
5. Don’t mix scopes; open a new task for extra work.

---

### 1. Global Rules
All coding/auth/ops standards live in `RULES.md`. Read that file before working. Conflicts → add a `QUESTION`.

---

### 2. Tasks & Subtasks

- [x] **Task 1 – Drizzle Schema Draft** (PLAN.md §2, DB_SCHEMA.md)  
  - [x] Shared tables implemented in `db/schema.ts`.  
  - [x] pgvector + JSONB columns, enums, indexes added.  
  - [x] `drizzle.config.ts` + npm scripts created.

- [x] **Task 2 – Neon Setup & Migration** (PLAN.md §2)  
  - [x] Neon project created, pgvector enabled.  
  - [x] `.env` populated with `DATABASE_URL`.  
  - [x] `pnpm run db:push` executed successfully.

- [x] **Task 3 – Repo Bootstrap** (PLAN.md §§0–1,5)  
  - [x] Confirm Next.js App Router + shadcn/Tailwind scaffold.  
  - [x] Create `.env.example` + document base envs.  
  - [x] Ensure lint/tsconfig match RULES.

- [x] **Task 4 – Wallet Auth API** (PLAN.md §3)  
  - [x] `/api/auth/nonce`: generate/store nonce in `wallet_session`.  
  - [x] `/api/auth/verify`: verify signature, persist session, issue JWT.  
  - [x] `/api/auth/refresh`: mint new 1h JWT.  
  - [x] Tests for happy/error paths.

- [x] **Task 5 – Cluster Aggregation API** (PLAN.md §§2 & 4)  
  - [x] Build `/api/clusters` with filters/pagination.  
  - [x] Join clusters → members → markets/contracts.  
  - [x] Return structure for dashboard grid.

- [x] **Task 6 – Saved Views API** (PLAN.md §4)  
  - [x] CRUD endpoints tied to wallet session.  
  - [x] Validate filter payloads (Zod).  
  - [x] Tests for ownership + constraints.

- [x] **Task 7 – UI Components** (PLAN.md §5)  
  - [x] TopNav w/ wallet state, filters, saved views.  
  - [x] Collection grid/cards + cluster drawer.  
  - [x] Saved views modal + filter controls.

- [x] **Task 8 – Live Feed Integration (Frontend)** (PLAN.md §6)  
  - [x] WebSocket client hooking to worker URL.  
  - [x] Manual reconnect + token refresh UX.  
  - [x] Worker offline banner/fallback.

- [x] **Task 9 – Testing & Polish (Frontend)** (PLAN.md §§7–9,11)  
  - [x] RTL tests (saved views, live feed).  
  - [x] Playwright smoke (wallet auth, grid, drawer).  
  - [x] Loading/error states + docs updates.

- [x] **Task 9.5 – Fix Linting Errors** (RULES.md §8)  
  - [x] Fix React unescaped entities in SavedViewsModal.tsx  
  - [x] Fix TypeScript issues in mockWebSocket.ts (unused vars, any types, Function types)  
  - [x] Fix useWebSocket.ts issues (variable access, missing deps, any types)

- [ ] **Task 10 – FastAPI Skeleton** (PLAN_VPS.md §§1–4)  
  - [ ] App layout, config loader, `/health`.  
  - [ ] DB helper + env wiring.  
  - [ ] Systemd template checked in.

- [ ] **Task 11 – Source Pollers** (PLAN_VPS.md §§3,5)  
  - [ ] Polymarket poller (5 s cadence, cursors, retry).  
  - [ ] Kalshi poller with same pattern.  
  - [ ] Shared scheduler integration.

- [ ] **Task 12 – Normalization & Persistence** (PLAN_VPS.md §3)  
  - [ ] Pydantic models per source.  
  - [ ] Upsert logic (`INSERT ... ON CONFLICT`) storing raw JSONB.  
  - [ ] Source cursor tracking table updates.

- [ ] **Task 13 – Embedding Integration** (PLAN_VPS.md §3)  
  - [ ] z-ai SDK wrapper + batching.  
  - [ ] Retry/backoff around API calls.  
  - [ ] Persist vectors + metadata.

- [ ] **Task 14 – Clustering Engine** (PLAN_VPS.md §3)  
  - [ ] pgvector similarity search + thresholding.  
  - [ ] Aggregate probability/liquidity math.  
  - [ ] Update `cluster` and `cluster_member`.

- [ ] **Task 15 – Live Feed Backend** (PLAN_VPS.md §§3–4)  
  - [ ] JWT signing/verification helper.  
  - [ ] WebSocket endpoint + ring buffer.  
  - [ ] Broadcast payload schema + fan-out manager.

- [ ] **Task 16 – Observability & Ops** (PLAN_VPS.md §§8–13)  
  - [ ] systemd deployment docs + env refs.  
  - [ ] Monitoring/alert setup (`/health`, logs).  
  - [ ] Deploy workflow + troubleshooting guide.

---

### 3. Question & Blocker Log
1. _Example:_ “Need API keys for Polymarket private endpoints?” — **OPEN**

---

### 4. Completion Tracking
| Task # | Description | Status | Notes |
| ------ | ----------- | ------ | ----- |
| 1 | Drizzle Schema Draft | ☑ | `db/schema.ts`, `drizzle.config.ts` |
| 2 | Neon Setup & Migration | ☑ | pgvector enabled, `pnpm run db:push` |
| 3 | Repo Bootstrap | ☑ | Next.js App Router, shadcn/Tailwind, tsconfig.json, .env.example |
| 4 | Wallet Auth API | ☑ | Auth endpoints, JWT handling, tests |
| 5 | Cluster Aggregation API | ☑ | Clusters endpoint with filters/pagination, tests |
| 6 | Saved Views API | ☑ | CRUD endpoints with ownership, validation, tests |
| 7 | UI Components | ☑ | TopNav, ClusterGrid, Drawer, SavedViewsModal |
| 8 | Live Feed Integration | ☑ | WebSocket hook, LiveFeedPanel, token refresh, tests |
| … | … | … | … |

---

Keep this document updated as scopes change.***
