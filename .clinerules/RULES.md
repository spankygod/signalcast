## SignalCast Global Rules

These rules apply to every change, regardless of task. Cline or any AI agent must read this file before coding.

---

### 1. Plan Alignment & Workflow
1. Every change must map to a specific section/task in `PLAN.md` or `TASKLIST.md`. No scope drift.
2. Before coding, restate the task and cite the plan reference in your worklog.
3. If requirements are unclear, stop and file a `QUESTION` entry in `TASKLIST.md` instead of guessing.
4. Finish one task at a time. Open follow-up tasks rather than mixing concerns.
5. Use interactive prompting: surface uncertainties immediately, propose solution options, and confirm partial outputs before making irreversible changes.

### 2. Coding Standards
**General Engineering**
- Design the module boundaries first; break work into composable units (`lib/`, `services/`, hooks, utilities) before touching UI or IO layers.
- Keep functions short (target <30 LOC) and single-purpose; separate orchestration shells from pure helpers.
- Prefer pure functions and explicit parameters over shared mutable state; inject side-effectful dependencies so they remain swappable/testable.
- Add or update focused unit tests for every new helper or utility before integrating it downstream.

**Next.js / TypeScript**
- App Router only; keep `strict: true`.
- Prefer React Server Components. Use client components only for interactive state (wallet connect, live feed UI).
- shadcn/ui components with Tailwind utilities. Keep styles consistent with design tokens.
- Encapsulate data fetching in server actions or API routes; avoid business logic in components.

**FastAPI / Python**
- Async-first: no blocking calls in the event loop.
- Use type hints everywhere; `pydantic` models validate all external payloads.
- Structure modules per plan (`pollers`, `normalizers`, etc.). Keep functions short and single-purpose.
- Log at `INFO`/`WARNING` levels only for high-signal events; never log secrets.

**Comments & Naming**
- Comment only when logic is non-obvious (e.g., clustering math, JWT expiry handling). No narration comments.
- Descriptive names (`cluster_similarity_threshold`, not `thresh`).

### 3. Data & Database Rules
1. Drizzle schema files (e.g., `drizzle/schema.ts`) are authoritative. Update them first, then run `drizzle-kit generate`/`drizzle-kit push` to produce SQL migrations and commit them.
2. All market upserts must store the raw source payload in a JSONB column plus `updated_at`.
3. Embedding vectors use pgvector with fixed dimension (currently `vector(1536)`). Keep migrations aligned with Neon’s extension requirements.
4. When adding columns/env vars, update both `PLAN.md` and `PLAN_VPS.md`.

### 4. Testing & Verification
1. Python: write pytest cases (async-friendly) for pollers, normalizers, embedding wrapper, JWT auth, WebSocket handshake.
2. Next.js: use React Testing Library for components and Playwright for wallet/auth flows when they change.
3. No feature merge without at least one automated test unless explicitly marked “UI-only placeholder”.
4. Document every command/test run in the task output.

### 5. Security & Auth
1. Handle wallet signatures via nonce challenge only; never store the signature itself.
2. WebSocket JWTs must expire after 1 hour. Include expiry validation in tests touching auth.
3. Validate and sanitize all external data before writing to the DB (pydantic schemas).
4. Keep secrets out of logs, config files, and git history.

### 6. Operational & Infrastructure
1. FastAPI worker lives at `/opt/signalcast-worker`; env vars in `/etc/market-worker.env`; systemd unit `market-worker`. Update docs before changing paths.
2. Any new dependency that affects deployment (packages, services, ports) must be documented in both plans.
3. Ensure `/health` endpoint stays lightweight and reflects real service status.
4. **Command restrictions:** Do **not** run `npm run dev`, `npm run lint`, `npm run build`, or any `git` commands unless the task explicitly instructs you to. Assume these are off-limits by default in automation.

### 7. Review & Reporting
1. Each completed task report must list:
   - Files changed with line references.
   - Commands and tests run.
   - Follow-up TODOs or open questions.
2. If blocked (missing API keys, upstream outage), stop work and log the blocker in `TASKLIST.md`.

### 8. Quality Bar
- Prefer small, composable modules and pure functions.
- No dead code, console logs (unless guarded), or commented-out blocks.
- Keep dependency surfaces minimal; avoid adding libraries without justification.
- Document invariants at module boundaries, keep public APIs stable, and run lint/tests locally before requesting review.

Follow these rules strictly. Update this file if standards evolve.***
