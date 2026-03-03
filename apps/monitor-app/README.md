# monitor-app

The Next.js dashboard application for next-cwv-monitor. It serves two purposes:

1. **Ingest API** (`POST /api/ingest`) — receives batched CWV events from the client SDK, validates them, and persists to ClickHouse.
2. **Dashboard UI** — displays Core Web Vitals, route breakdowns, and custom events for all projects. Includes multi-user auth (Better Auth).

## Getting Started

The recommended way to run locally is from the **repo root**:

```bash
pnpm docker:dev
```

This starts ClickHouse, runs migrations, seeds demo data, and launches the monitor at [http://localhost:3000](http://localhost:3000). See [`CONTRIBUTING.md`](../../CONTRIBUTING.md) for details.

> If you already have ClickHouse running separately, you can use `pnpm dev` inside this directory instead.

## Stack

- **Next.js 16** App Router
- **ClickHouse** — analytics storage
- **Better Auth** — authentication
- **Tailwind CSS + shadcn/ui** — UI

## Further reading

- [`ARCHITECTURE.md`](../../ARCHITECTURE.md) — system diagram and component breakdown
- [`DEPLOYMENT.md`](../../DEPLOYMENT.md) — self-hosting guide and environment variables
- [`clickhouse/SCHEMA.md`](./clickhouse/SCHEMA.md) — database schema
- [`CONTRIBUTING.md`](../../CONTRIBUTING.md) — local development setup
