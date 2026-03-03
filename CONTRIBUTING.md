# Contributing

Thanks for helping us improve next-cwv-monitor! This guide covers development setup, coding standards, and how to submit changes.

> 📐 New to the codebase? Start with [`ARCHITECTURE.md`](./ARCHITECTURE.md) for a system design overview.

## Repository map

- `apps/monitor-app` — Monitor UI + API (Next.js). Layered domain/services/repos; ClickHouse-backed.
- `apps/client-app` — Demo Next.js app using the SDK.
- `packages/client-sdk` — SDK shipped to monitored apps (tsup + Vitest).
- `packages/cwv-monitor-contracts` — Shared types/schemas.

## Requirements

- Node.js ≥ 24
- pnpm > 10.1
- Docker + Docker Compose

## Development setup

```bash
cp apps/monitor-app/.env.example apps/monitor-app/.env
pnpm install
pnpm docker:dev
```

`pnpm docker:dev` starts the full stack via Docker Compose:
- **ClickHouse** — analytics database
- **migrations** — runs ClickHouse schema migrations (short-lived, then exits)
- **monitor-app** — dashboard + ingest API (http://localhost:3000)
- **seed-demo** — seeds demo data on first start

Login with credentials from your `.env` file (defaults: `user@example.com` / `password`).

> To also run the demo **client-app** alongside the SDK in watch mode, use `pnpm dev:client` from the repo root (requires the monitor to already be running).

## Coding conventions

Key highlights (see [`CODE_STYLE.md`](./CODE_STYLE.md) for the full guide):

- **API routes** own HTTP concerns (parse, validate, status codes, responses).
- **Services** enforce invariants/orchestration; no `NextRequest/NextResponse`.
- **Repositories** own SQL and DB conversions; always scope by `project_id`; prefer bounded time filters. See [`SCHEMA.md`](./apps/monitor-app/clickhouse/SCHEMA.md) for database structure.
- **Commands** (`*Command`) for mutations/side-effects; **queries** (`*Query`) for reads.
- Keep domain DTOs stable; use `Date` in domain, convert at repository boundaries.

## Testing & checks

- **SDK** (`packages/client-sdk`) — see [`SDK README`](./packages/client-sdk/README.md) for API details:
  ```bash
  pnpm --filter next-cwv-monitor lint
  pnpm --filter next-cwv-monitor test
  pnpm --filter next-cwv-monitor build
  ```
- **Monitor app** (`apps/monitor-app`):
  ```bash
  pnpm --filter cwv-monitor-app lint
  pnpm --filter cwv-monitor-app build
  pnpm --filter cwv-monitor-app test:integration
  ```

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/). Examples:

```text
feat: add hourly aggregates for route breakdowns
fix: correct INP threshold for needs-improvement rating
chore: upgrade ClickHouse client to 1.14
docs: clarify sampleRate behaviour in SDK README
```

## Pull requests

- Keep PRs small and focused; split large changes.
- Include what/why, tests run, and any migration/env changes. Add screenshots for UI.
- Update docs when behavior or configuration changes (`README.md`, `CODE_STYLE.md`, package READMEs).
- Ensure schema/SQL changes have migrations and (ideally) integration tests.
