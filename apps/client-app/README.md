# client-app

A demo Next.js application that uses the `next-cwv-monitor` SDK. It exists to:

- Demonstrate SDK integration in a realistic Next.js app.
- Generate real CWV events and custom events against the local monitor for development and testing.

## Getting Started

From the **repo root** (requires the monitor to already be running via `pnpm docker:dev`):

```bash
pnpm dev:client
```

This starts the client-app on [http://localhost:3001](http://localhost:3001) alongside the SDK in watch mode. See [`CONTRIBUTING.md`](../../CONTRIBUTING.md) for the full development setup.

## SDK integration example

See `src/app/providers.tsx` for how `CWVMonitor` is wired up. For full SDK documentation, see [`packages/client-sdk/README.md`](../../packages/client-sdk/README.md).
