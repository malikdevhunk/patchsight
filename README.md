# PatchSight — Autonomous Visual Incident Commander

> **Designed, developed & built by [Saddam Malik](https://saddammalik.com)**
> Built for the **Nebius AI Builder Hackathon: Built on NVIDIA Accelerated Computing**

**Live demo:** https://patchsight.pages.dev (no login required — opens in *Instant Replay* mode; add your own keys in the *BYOK* modal to switch to live calls)

**PatchSight** is an autonomous visual incident commander and self-healing release engineer. When production breaks, engineers receive screenshots of occluded checkout buttons, Grafana P99 latency cliffs, and mobile RTL overflows — visual defects that text-only LLMs cannot see.

PatchSight runs a 4-stage incident loop:
1. **Visual Forensics (Nebius Token Factory + NVIDIA Nemotron 3.5 Super VL)** — Inspects production screenshots and telemetry charts directly via `https://api.tokenfactory.nebius.com/v1/` (no third-party router), emits spatial bounding boxes and maps them to repository lines.
2. **Live Web Intelligence (Tavily Search + Extract + Crawl)** — Searches breaking vendor changelogs/CVEs, extracts official migration docs, and crawls API replacement docs, attaching `[1][2][3]` citations to the patch.
3. **Patch Synthesis & Guardrails (DeepSeek-R1-0528 critic + OpenShell-inspired policy checks)** — Produces a unified git diff plus a Playwright/Vitest regression test, scores the patch with `deepseek-ai/DeepSeek-R1-0528` on Nebius Token Factory, and enforces filesystem, egress, credential-scrubbing and checkpoint policies.
4. **Human-in-the-Loop Multi-App Dispatch (Composio)** — Previews and dispatches actions across **GitHub**, **Linear**, **Slack**, **Gmail** and **Google Calendar** only after explicit user confirmation.

## Architecture

```
 Screenshot / Grafana chart / mobile capture
                 │
                 ▼
 ┌───────────────────────────────────────────┐
 │ Stage 1  Nebius Token Factory (direct)    │
 │          nvidia/Nemotron-3.5-Super-VL     │  → bounding boxes + forensic reasoning
 └───────────────────────────────────────────┘
                 │
                 ▼
 ┌───────────────────────────────────────────┐
 │ Stage 2  Tavily  /search → /extract →     │  → cited breaking-change facts [1][2][3]
 │                  /crawl                   │
 └───────────────────────────────────────────┘
                 │
                 ▼
 ┌───────────────────────────────────────────┐
 │ Stage 3  Patch diff + regression test     │
 │          deepseek-ai/DeepSeek-R1-0528     │  → critic score
 │          OpenShell-style policy guardrails│  → fs / network / secrets / checkpoints
 └───────────────────────────────────────────┘
                 │
                 ▼
 ┌───────────────────────────────────────────┐
 │ Stage 4  Composio (confirmation-gated)    │  → GitHub PR · Linear · Slack · Gmail · Calendar
 └───────────────────────────────────────────┘
```

| Path | Role |
|---|---|
| `server/src/clients/nebius.ts` | Direct Nebius Token Factory client (Nemotron 3.5 Super VL vision + DeepSeek-R1 critic), cost model |
| `server/src/clients/tavily.ts` | Tavily `/search`, `/extract`, `/crawl` pipeline |
| `server/src/clients/composio.ts` | Composio v3 tool execution with mandatory confirmation gate |
| `server/src/clients/openshell.ts` | OpenShell-inspired guardrails (write allowlist, egress allowlist, secret redaction) |
| `server/src/orchestrator.ts` | 4-stage diagnosis pipeline |
| `server/src/scenarios/presets.ts` | 3 recorded incident scenarios used for replay |
| `server/src/eval/benchmark.ts` | 12-case eval harness (`npm run eval`) |
| `web/` | Vite + React + TypeScript + Tailwind workbench |

## Evaluation harness (`npm run eval`)

The harness scores a 12-case incident suite. **Transparency note:** the per-case outcomes, latencies and token counts below are recorded fixture values stored in `server/src/eval/benchmark.ts`; they are not yet the output of live model calls. Running the harness with live Nebius Token Factory keys against the suite is the next verification step.

| Case | Category | Incident | Nemotron 3.5 Super VL | Text-only baseline |
|---|---|---|---|---|
| EV-01 | UI Occlusion | ConsentDrawer z-9999 blocking Pay CTA | pass | blind |
| EV-02 | Telemetry Chart | Grafana P99 cliff aligned to deploy marker | pass | pass |
| EV-03 | RTL / i18n | Arabic RTL total price clipped on 390px viewport | pass | blind |
| EV-04 | API Breaking | Stripe confirmation_token 400 banner + stack | pass | pass |
| EV-05 | UI Occlusion | Sticky chat widget overlapping Submit KYC button | pass | blind |
| EV-06 | Telemetry Chart | Redis memory sawtooth eviction pattern | pass | blind |
| EV-07 | Mobile Layout | iOS Safe-Area notch hiding back arrow | pass | blind |
| EV-08 | API Breaking | Cloudflare Worker 1102 CPU limit trace | pass | pass |
| EV-09 | RTL / i18n | BiDi mixed English/Arabic invoice column flip | pass | blind |
| EV-10 | UI Occlusion | Dark-mode contrast failure (white-on-white menu) | pass | blind |
| EV-11 | API Breaking | Next.js async cookies() hydration warning | pass | pass |
| EV-12 | Mobile GPU | WebGL shader z-fighting on low-end Android | miss | pass |

Recorded totals: visual + text **11/12 (91.7%)** vs text-only **5/12 (41.7%)**.

## Quickstart

```bash
cp .env.example .env
# Optional: add NEBIUS_API_KEY, TAVILY_API_KEY, COMPOSIO_API_KEY for live mode.
# Without keys the server runs deterministic replay of the recorded scenarios.

# Backend + tests + eval harness
cd server && npm install && npm test && npm run eval
npm run dev            # http://localhost:8787

# Frontend workbench (separate terminal)
cd web && npm install
npm run dev            # http://localhost:5173 (proxies /api to :8787)
npm run build          # static output in web/dist (deployable to Cloudflare Pages)
```

### API
- `GET /api/health`, `GET /api/scenarios`, `GET /api/eval`
- `POST /api/diagnose` — `{ scenarioId?, customImageBase64?, customSymptom?, apiKeys? }`
- `POST /api/composio/execute` — requires `confirmedByUser: true`

## License

Released under the **MIT License** — see [LICENSE](./LICENSE).

---

Designed, developed & built by [Saddam Malik](https://saddammalik.com)
