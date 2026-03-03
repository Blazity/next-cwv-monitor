<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.assets/dark_mode.png">
    <source media="(prefers-color-scheme: light)" srcset="./.assets/light_mode.png">
    <img alt="CWV Monitor dashboard screenshot" src="./.assets/light_mode.png" width="900">
  </picture>
</p>

<h1 align="center">next-cwv-monitor</h1>

<p align="center">
  Self-hosted Core Web Vitals monitoring for Next.js: collect performance data from real users, correlate metrics with conversion events, and see data in real-time. Free & open source.
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License"></a>
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome"></a>
  <a href="./packages/client-sdk"><img src="https://img.shields.io/badge/SDK_gzip-<5_kB-blue" alt="SDK bundle size"></a>
  <img src="https://img.shields.io/badge/SDK-Next.js_13+-black.svg" alt="SDK: Next.js 13+">
  <img src="https://img.shields.io/badge/Monitor-Next.js_16-black.svg" alt="Monitor: Next.js 16">
  <img src="https://img.shields.io/badge/ClickHouse-25.8-yellow.svg" alt="ClickHouse">
</p>

<p align="center">
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-features">Features</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-faq">FAQ</a> •
  <a href="#-contributing">Contributing</a>
</p>

## 🎯 Overview

Google's Core Web Vitals directly impact your **SEO rankings** and **user experience**. Yet existing monitoring solutions are either expensive, lack deep Next.js integration, or don't provide route-level insights.

**next-cwv-monitor** is a **free, self-hosted alternative** purpose-built for Next.js developers:

- 🏠 **Self-hosted** — Your data stays on your infrastructure, no vendor lock-in
- 📊 **Real User Monitoring** — Capture LCP, INP, CLS, TTFB, and FCP from actual visitors
- 🎯 **Custom Events** — Correlate CWV with conversions, purchases, signups
- ⚡ **Lightweight SDK** — <5 kB gzipped, zero impact on your app's performance
- 🔒 **Privacy-first** — No cookies, no personal data, GDPR-compliant by design

## 🚀 Quick Start

There are two parts: the **monitor** (server that stores and displays metrics) and the **SDK** (snippet you add to your Next.js app).

> **Prerequisites:** [Node.js](https://nodejs.org/) ≥ 24, [pnpm](https://pnpm.io/) ≥ 10.1, and [Docker](https://www.docker.com/). See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for full setup details.

**Step 1 — Run the monitor** locally:

```bash
git clone https://github.com/Blazity/next-cwv-monitor.git
cd next-cwv-monitor
cp apps/monitor-app/.env.example apps/monitor-app/.env  # defaults work for local dev
pnpm install
pnpm docker:dev
```

The dashboard is now running at [http://localhost:3000](http://localhost:3000). See the [Deployment Guide](./DEPLOYMENT.md) for production self-hosting.

**Step 2 — Create a project** in the monitor dashboard and copy the project UUID.

**Step 3 — Add the SDK** to the Next.js app you want to monitor:

```bash
npm install next-cwv-monitor
```

```tsx
// app/providers.tsx — wrap your root layout with this provider
"use client";
import { CWVMonitor } from "next-cwv-monitor/app-router";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CWVMonitor
      projectId="YOUR_PROJECT_UUID" // Paste the UUID from the dashboard
      endpoint="http://localhost:3000" // In production, use your deployed monitor URL
    >
      {children}
    </CWVMonitor>
  );
}
```

> 💡 Using Pages Router? Import from `next-cwv-monitor/pages-router` instead and wrap your `_app.tsx`. See [SDK docs](./packages/client-sdk/README.md) for details.

That's it! Your app will start sending CWV metrics 🎉

## ✨ Features

- 📊 **Real User Monitoring** — Capture LCP, INP, CLS, TTFB, and FCP from actual visitors
- 🛤️ **Next.js Router Integration** — Automatic route detection and normalization (`/blog/[slug]`)
- 📱 **Device Segmentation** — Filter metrics by desktop vs. mobile
- 📈 **Percentile Analysis** — View p50, p75, p90, p95, p99 distributions
- 🎯 **Custom Events** — Track business events and correlate with web vitals
- 👁️ **Page Views** — Automatic tracking for conversion analysis
- 🎛️ **Multi-project** — Monitor all your Next.js apps from one dashboard
- 🔐 **Multi-tenant Auth** — Role-based access control with Better Auth
- 🔄 **App & Pages Router** — Full support for both Next.js routing paradigms
- ⚡ **Lightweight SDK** — <5 kB gzipped, tree-shakeable, router-specific entrypoints
- 📡 **Smart Batching** — Efficient event delivery with automatic flush on idle/unload
- 🚀 **ClickHouse Backend** — Blazing fast analytics on billions of events

## 📸 Screenshots

<details>
<summary><strong>Dashboard Overview</strong></summary>
<p align="center">
  <img src="./.assets/dashboard-overview.png" alt="Dashboard Overview" width="800">
  <br>
  <em>Dashboard overview showing CWV metrics across all routes</em>
</p>
</details>

<details>
<summary><strong>Route Detail View</strong></summary>
<p align="center">
  <img src="./.assets/route-detail.png" alt="Route Detail View" width="800">
  <br>
  <em>Drill down into individual routes with percentile distributions</em>
</p>
</details>

<details>
<summary><strong>Custom Events</strong></summary>
<p align="center">
  <img src="./.assets/custom-events.png" alt="Custom Events" width="800">
  <br>
  <em>Track custom business events correlated with Core Web Vitals</em>
</p>
</details>

## 📦 Installation

Run the interactive setup wizard:

```bash
curl -fsSL https://raw.githubusercontent.com/Blazity/next-cwv-monitor/main/setup.sh | bash
```

The wizard downloads Docker Compose files, guides you through configuration (including optional SSL), and generates secure secrets automatically.

> 📖 For complete deployment options, see [`DEPLOYMENT.md`](./DEPLOYMENT.md).

## ❓ FAQ

<details open>
<summary><strong>Why self-host CWV monitoring?</strong></summary>

Self-hosting gives you **full data ownership**, no per-seat pricing, custom event correlation with business metrics, and the flexibility to run on your own infrastructure with no external dependencies.

</details>

<details open>
<summary><strong>What's the performance impact of the SDK?</strong></summary>

The SDK is designed to be lightweight with tree-shakeable router-specific entrypoints. Events are batched and sent asynchronously using sendBeacon for reliable delivery without blocking navigation.

</details>

<details open>
<summary><strong>How long is data retained?</strong></summary>

Default retention: **Raw events** — 90 days, **Daily aggregates** — 365 days. Older data is automatically cleaned up by ClickHouse TTL.

</details>

## 🤝 Contributing

We welcome contributions! See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for development setup, coding guidelines, and how to submit pull requests.

## 📄 License

This project is [MIT licensed](./LICENSE).

---

<p align="center">
  <sub>Built with ❤️ by <a href="https://github.com/blazity">Blazity</a></sub>
</p>
