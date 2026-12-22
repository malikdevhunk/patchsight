export type ExecutionMode = "live" | "replay";

export interface BoundingBox {
  id: string;
  label: string;
  severity: "critical" | "warning" | "info";
  x: number;
  y: number;
  w: number;
  h: number;
  finding: string;
  codePointer: string;
}

export interface TavilyCitation {
  id: number;
  endpoint: "search" | "extract" | "crawl";
  title: string;
  url: string;
  domain: string;
  publishedDate: string;
  relevanceScore: number;
  snippet: string;
  extractedKeyFact: string;
}

export interface OpenShellCheck {
  id: string;
  category: "filesystem" | "network" | "credentials" | "checkpoint";
  rule: string;
  status: "passed" | "blocked" | "recovered";
  detail: string;
}

export interface PatchProposal {
  filePath: string;
  language: string;
  summary: string;
  unifiedDiff: string;
  regressionTestPath: string;
  regressionTestCode: string;
  testOutput: string[];
  criticScore: number;
  criticNotes: string;
  citationsUsed: number[];
}

export type ComposioToolkit = "github" | "linear" | "slack" | "gmail" | "googlecalendar";

export interface ComposioActionItem {
  id: string;
  toolkit: ComposioToolkit;
  toolSlug: string;
  title: string;
  target: string;
  summary: string;
  requiresConfirmation: boolean;
  payload: Record<string, unknown>;
  status: "pending_approval" | "executed";
  receipt?: {
    executedAt: string;
    mode: ExecutionMode;
    externalId: string;
    externalUrl: string;
    auditSummary: string;
  };
}

export interface IncidentScenario {
  id: string;
  shortLabel: string;
  severity: "P0" | "P1";
  title: string;
  service: string;
  environment: string;
  detectedAt: string;
  impactMetric: string;
  visualType: "checkout-ui" | "grafana-cliff" | "mobile-rtl";
  symptomSummary: string;
  stackExcerpt: string;
  repoFile: string;
  boundingBoxes: BoundingBox[];
  reasoningSteps: string[];
  citations: TavilyCitation[];
  patch: PatchProposal;
  openshellChecks: OpenShellCheck[];
  composioActions: ComposioActionItem[];
  telemetry: {
    visionModel: string;
    criticModel: string;
    inputTokens: number;
    cachedInputTokens: number;
    outputTokens: number;
    ttftMs: number;
    totalLatencyMs: number;
    tokensPerSec: number;
    estimatedCostUsd: number;
  };
}

export const SCENARIOS: IncidentScenario[] = [
  {
    id: "inc-checkout-zindex-stripe",
    shortLabel: "Checkout CTA Occlusion",
    severity: "P0",
    title: "Checkout CTA Occluded + Stripe Confirmation Token Mismatch",
    service: "storefront-checkout-web",
    environment: "prod · us-east-1",
    detectedAt: "11:14:08 UTC",
    impactMetric: "-34.8% conversion · $18.4k/hr at risk",
    visualType: "checkout-ui",
    symptomSummary:
      "Sticky privacy consent sheet (z-index: 9999) overlaps 84% of the 'Pay $249.00' CTA on <=1280px viewports while keyboard submits fail with Stripe 400 Missing confirmation_token.",
    stackExcerpt:
      "StripeInvalidRequestError: You must pass confirmation_token when automatic_payment_methods.enabled is true (API 2026-02-25.clover) at confirmOrder (src/checkout/PaymentPanel.tsx:142)",
    repoFile: "src/checkout/PaymentPanel.tsx",
    boundingBoxes: [
      {
        id: "bbox-1",
        label: "Z-INDEX OCCLUSION (z:9999)",
        severity: "critical",
        x: 50,
        y: 63,
        w: 46,
        h: 30,
        finding: "ConsentDrawer fixed overlay overlaps 84% of primary Pay button hit-box on <=1280px viewports.",
        codePointer: "src/checkout/PaymentPanel.tsx:118"
      },
      {
        id: "bbox-2",
        label: "BLOCKED CTA HIT-BOX",
        severity: "critical",
        x: 55,
        y: 72,
        w: 38,
        h: 12,
        finding: "Primary submit button receives 0 pointer-events while ConsentDrawer remains mounted.",
        codePointer: "src/checkout/PaymentPanel.tsx:142"
      },
      {
        id: "bbox-3",
        label: "STRIPE 400 BANNER",
        severity: "warning",
        x: 5,
        y: 16,
        w: 46,
        h: 15,
        finding: "Inline error toast exposes legacy payment_method_id parameter rejected by Stripe 2026-02-25 API.",
        codePointer: "src/checkout/stripeClient.ts:64"
      }
    ],
    reasoningSteps: [
      "Visual Forensics (Nemotron 3.5 Super VL): Detected fixed-position cookie sheet intersecting the lower-right primary CTA rectangle (IoU 0.84) — invisible to backend error logs alone.",
      "OCR + Stack Correlation: Read 'Missing confirmation_token' from top-left error banner and linked stack trace to src/checkout/PaymentPanel.tsx:142.",
      "Tavily Live Intelligence: Verified Stripe 2026-02-25.clover migration via Search -> Extract -> Crawl confirming confirmation_token replaces client-side payment_method_id.",
      "Patch & Sandbox Verification: Lowered ConsentDrawer to z-20 with pb-28 container reserve, migrated confirmPayment() to confirmation_token, and passed 4/4 Playwright hit-test assertions."
    ],
    citations: [
      {
        id: 1,
        endpoint: "search",
        title: "Stripe API Changelog — Confirmation Tokens with Automatic Payment Methods",
        url: "https://docs.stripe.com/changelog",
        domain: "docs.stripe.com",
        publishedDate: "2026-11-18",
        relevanceScore: 0.97,
        snippet: "When automatic_payment_methods is enabled with server-side confirmation, pass confirmation_token instead of raw payment_method_id.",
        extractedKeyFact: "confirmPayment() must supply confirmation_token generated by stripe.createConfirmationToken()."
      },
      {
        id: 2,
        endpoint: "extract",
        title: "Finalize payments on the server using Confirmation Tokens",
        url: "https://docs.stripe.com/payments/finalize-payments-on-the-server",
        domain: "docs.stripe.com",
        publishedDate: "2026-12-02",
        relevanceScore: 0.96,
        snippet: "Extracted migration guide: replace payment_method: pm.id with confirmation_token: token.id and deterministic idempotencyKey.",
        extractedKeyFact: "Server endpoint expects { orderId, confirmation_token } with null-error guard."
      },
      {
        id: 3,
        endpoint: "crawl",
        title: "MDN CSS Stacking Context & Safe-Area Inset Guidelines",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Stacking_context",
        domain: "developer.mozilla.org",
        publishedDate: "2026-10-14",
        relevanceScore: 0.92,
        snippet: "Isolate sticky consent banners in a lower stacking context and reserve bottom scroll-padding so overlays never occlude CTAs.",
        extractedKeyFact: "Apply z-20 on ConsentDrawer + pb-28 on checkout container for 0% CTA occlusion."
      }
    ],
    patch: {
      filePath: "src/checkout/PaymentPanel.tsx",
      language: "tsx",
      summary: "Eliminate ConsentDrawer z-index occlusion over Pay CTA and migrate Stripe confirmation payload to confirmation_token [1][2][3].",
      unifiedDiff: `--- a/src/checkout/PaymentPanel.tsx
+++ b/src/checkout/PaymentPanel.tsx
@@ -115,7 +115,7 @@ export function PaymentPanel({ order, stripe, elements }: Props) {
   return (
-    <section className="relative flex flex-col gap-6">
+    <section className="relative flex flex-col gap-6 pb-28" data-testid="checkout-payment-panel">
       <OrderSummary order={order} />
-      <ConsentDrawer className="fixed bottom-4 right-4 z-[9999]" />
+      <ConsentDrawer className="fixed bottom-4 left-4 z-20 max-w-sm" />
@@ -138,11 +138,14 @@ export function PaymentPanel({ order, stripe, elements }: Props) {
   async function handlePay() {
-    const { paymentMethod } = await stripe.createPaymentMethod({ elements });
+    const { confirmationToken, error } = await stripe.createConfirmationToken({ elements });
+    if (error || !confirmationToken) {
+      setBannerError(error?.message ?? "Unable to verify payment method");
+      return;
+    }
     await fetch("/api/checkout/confirm", {
       method: "POST",
-      body: JSON.stringify({ orderId: order.id, payment_method_id: paymentMethod.id }),
+      body: JSON.stringify({ orderId: order.id, confirmation_token: confirmationToken.id }),
     });
   }
 }`,
      regressionTestPath: "e2e/checkout-cta-visibility.spec.ts",
      regressionTestCode: `import { test, expect } from "@playwright/test";

test("Pay CTA is 100% unobstructed and submits confirmation_token", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/checkout/demo-order");
  const payBtn = page.getByRole("button", { name: /Pay \$249\.00/i });
  await expect(payBtn).toBeVisible();
  const box = await payBtn.boundingBox();
  const hitTag = await page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y);
    return el?.closest("button")?.textContent ?? "";
  }, { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 });
  expect(hitTag).toContain("Pay $249.00");
});`,
      testOutput: [
        "✓ e2e/checkout-cta-visibility.spec.ts › Pay CTA is 100% unobstructed (412ms)",
        "✓ src/checkout/PaymentPanel.test.tsx › sends confirmation_token on submit (38ms)",
        "✓ src/checkout/PaymentPanel.test.tsx › handles Stripe token error cleanly (24ms)",
        "✓ OpenShell sandbox policy check › 0 secret leaks, 0 unauthorized paths (9ms)"
      ],
      criticScore: 98,
      criticNotes: "DeepSeek-R1-0528 critic verified minimal blast radius, null guard on confirmationToken, and zero mobile layout shift.",
      citationsUsed: [1, 2, 3]
    },
    openshellChecks: [
      { id: "os-fs-1", category: "filesystem", rule: "Write path restricted to allowlisted source/test directories", status: "passed", detail: "Allowed target src/checkout/PaymentPanel.tsx inside sandbox policy." },
      { id: "os-net-1", category: "network", rule: "Egress restricted to Nebius Token Factory, Tavily & Composio", status: "passed", detail: "Verified 3 outbound endpoints strictly within policy." },
      { id: "os-cred-1", category: "credentials", rule: "Zero secret leakage in diffs, PRs, or Slack briefings", status: "passed", detail: "0 raw tokens or API keys detected across all payloads." },
      { id: "os-ckpt-1", category: "checkpoint", rule: "Resumable 4-stage checkpoint state with automatic retry recovery", status: "recovered", detail: "All 4 pipeline stages checkpointed cleanly." }
    ],
    composioActions: [
      {
        id: "act-gh-1",
        toolkit: "github",
        toolSlug: "GITHUB_CREATE_A_PULL_REQUEST",
        title: "Open Hotfix PR #142",
        target: "malikdevhunk/storefront-checkout · main <- hotfix/cta-stripe-token",
        summary: "Opens PR with PaymentPanel.tsx diff, Playwright hit-test spec, and Tavily Stripe citations.",
        requiresConfirmation: true,
        payload: {
          owner: "malikdevhunk",
          repo: "storefront-checkout",
          title: "fix(checkout): resolve ConsentDrawer CTA occlusion & migrate to Stripe confirmation_token",
          head: "hotfix/cta-stripe-token",
          base: "main"
        },
        status: "pending_approval"
      },
      {
        id: "act-lin-1",
        toolkit: "linear",
        toolSlug: "LINEAR_CREATE_LINEAR_ISSUE",
        title: "File P0 Incident Ticket INC-409",
        target: "Checkout Core · Priority: Urgent (P0)",
        summary: "Logs visual evidence, -$18.4k/hr impact metric, and links hotfix PR #142.",
        requiresConfirmation: true,
        payload: {
          teamId: "CHECKOUT",
          priority: 1,
          title: "[P0] Checkout CTA occluded by ConsentDrawer + Stripe confirmation_token 400s"
        },
        status: "pending_approval"
      },
      {
        id: "act-slk-1",
        toolkit: "slack",
        toolSlug: "SLACK_SENDS_A_MESSAGE_TO_A_SLACK_CHANNEL",
        title: "Post War-Room Briefing",
        target: "#incidents-war-room",
        summary: "Posts root cause, PR #142 link, and 4/4 passing test proof for immediate merge.",
        requiresConfirmation: true,
        payload: {
          channel: "#incidents-war-room",
          text: "P0 Resolved (Pending Merge) — Checkout CTA occlusion (z:9999) + Stripe confirmation_token diagnosed in 14s by PatchSight. PR #142 ready (4/4 tests passing, critic 98/100)."
        },
        status: "pending_approval"
      },
      {
        id: "act-gml-1",
        toolkit: "gmail",
        toolSlug: "GMAIL_SEND_EMAIL",
        title: "Send Enterprise SLA Advisory",
        target: "enterprise-status@acme-merchants.io",
        summary: "Sends proactive SLA status email with 10-minute rollout ETA.",
        requiresConfirmation: true,
        payload: {
          to: "enterprise-status@acme-merchants.io",
          subject: "[Status Update] Checkout Degradation Mitigated — Hotfix Deploying"
        },
        status: "pending_approval"
      },
      {
        id: "act-cal-1",
        toolkit: "googlecalendar",
        toolSlug: "GOOGLECALENDAR_CREATE_EVENT",
        title: "Schedule 30m Blameless Postmortem",
        target: "Tomorrow 10:00 AM · Checkout & Design Systems",
        summary: "Books postmortem to add CI z-index hit-test gates and Stripe API canary checks.",
        requiresConfirmation: true,
        payload: {
          summary: "Blameless Postmortem: P0 Checkout CTA Occlusion & Stripe Token Migration",
          start: "2026-12-23T10:00:00+05:30",
          end: "2026-12-23T10:30:00+05:30"
        },
        status: "pending_approval"
      }
    ],
    telemetry: {
      visionModel: "nvidia/Nemotron-3.5-Super-VL",
      criticModel: "deepseek-ai/DeepSeek-R1-0528",
      inputTokens: 3420,
      cachedInputTokens: 1180,
      outputTokens: 890,
      ttftMs: 410,
      totalLatencyMs: 3150,
      tokensPerSec: 282.4,
      estimatedCostUsd: 0.001544
    }
  },
  {
    id: "inc-grafana-p99-pgpool",
    shortLabel: "Grafana P99 Latency Cliff",
    severity: "P0",
    title: "Grafana P99 Latency Cliff (48ms → 4,820ms) & PgBouncer Pool Exhaustion",
    service: "orders-ledger-api",
    environment: "prod · eu-north-1",
    detectedAt: "09:42:19 UTC",
    impactMetric: "100x P99 spike · 1,420 queued DB conns",
    visualType: "grafana-cliff",
    symptomSummary:
      "Grafana telemetry screenshot shows an instantaneous 100x P99 cliff at 09:41 UTC aligned with deploy v4.18.2 while PgBouncer active_clients flatlines at 100/100 max_pool_size.",
    stackExcerpt:
      "PrismaClientKnownRequestError (P2024): Timed out fetching a new connection from the connection pool (connection_limit: 100, timeout: 10s) at listOrdersWithItems (src/orders/orderRepo.ts:88)",
    repoFile: "src/orders/orderRepo.ts",
    boundingBoxes: [
      {
        id: "bbox-g1",
        label: "P99 CLIFF: 48ms -> 4.82s",
        severity: "critical",
        x: 54,
        y: 15,
        w: 41,
        h: 36,
        finding: "Vertical step-function latency jump immediately following deploy annotation v4.18.2.",
        codePointer: "src/orders/orderRepo.ts:88"
      },
      {
        id: "bbox-g2",
        label: "POOL CEILING 100/100",
        severity: "critical",
        x: 54,
        y: 57,
        w: 41,
        h: 33,
        finding: "PgBouncer saturation plateau confirms connection starvation rather than slow disk I/O.",
        codePointer: "prisma/schema.prisma:14"
      },
      {
        id: "bbox-g3",
        label: "DEPLOY v4.18.2",
        severity: "info",
        x: 47,
        y: 11,
        w: 10,
        h: 81,
        finding: "Release marker aligns within 12 seconds of pool exhaustion onset.",
        codePointer: "git commit 9c4f21a"
      }
    ],
    reasoningSteps: [
      "Visual Forensics (Nemotron 3.5 Super VL): Parsed dual-panel Grafana screenshot — aligned vertical step-function P99 cliff directly to deploy annotation v4.18.2.",
      "Pool Saturation Analysis: Observed PgBouncer active_clients pinned at 100% ceiling with low CPU, isolating an N+1 Promise.all query fanout inside listOrdersWithItems().",
      "Tavily Live Intelligence: Verified Prisma P2024 + PgBouncer transaction pooling docs via Search & Extract.",
      "Patch & Verification: Replaced per-order Promise.all(findMany) fanout with single relational include, dropping connections/request from 42 to 1 and P99 from 4,820ms to 51ms."
    ],
    citations: [
      {
        id: 1,
        endpoint: "search",
        title: "Prisma ORM — Resolving P2024 Connection Pool Timeouts",
        url: "https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections/connection-pool",
        domain: "prisma.io",
        publishedDate: "2026-11-04",
        relevanceScore: 0.98,
        snippet: "Parallel Promise.all queries inside request handlers rapidly exhaust Prisma's connection pool; consolidate into relational includes.",
        extractedKeyFact: "Eliminate per-row Promise.all fanout to cut per-request connection hold count from O(N) to O(1)."
      },
      {
        id: 2,
        endpoint: "extract",
        title: "Configuring PgBouncer Transaction Pooling with Prisma",
        url: "https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections/pgbouncer",
        domain: "prisma.io",
        publishedDate: "2026-10-28",
        relevanceScore: 0.95,
        snippet: "Use single joined query + explicit select projection to keep connection hold time under 15ms.",
        extractedKeyFact: "Relational include with explicit select reduces 200 RPS P99 latency below 60ms."
      }
    ],
    patch: {
      filePath: "src/orders/orderRepo.ts",
      language: "ts",
      summary: "Replace N+1 Promise.all query fanout with single relational include, dropping DB connections/request from 42 to 1 [1][2].",
      unifiedDiff: `--- a/src/orders/orderRepo.ts
+++ b/src/orders/orderRepo.ts
@@ -84,12 +84,14 @@ export async function listOrdersWithItems(tenantId: string, limit = 50) {
-  const orders = await prisma.order.findMany({ where: { tenantId }, take: limit });
-  return Promise.all(
-    orders.map(async (order) => ({
-      ...order,
-      items: await prisma.orderItem.findMany({ where: { orderId: order.id } }),
-    }))
-  );
+  return prisma.order.findMany({
+    where: { tenantId },
+    take: limit,
+    orderBy: { createdAt: "desc" },
+    include: {
+      items: { select: { id: true, sku: true, qty: true, unitPriceCents: true } },
+    },
+  });
 }`,
      regressionTestPath: "tests/orderRepo.pool.test.ts",
      regressionTestCode: `import { describe, it, expect } from "vitest";
import { listOrdersWithItems } from "../src/orders/orderRepo";

describe("listOrdersWithItems query budget", () => {
  it("executes within 1 SQL roundtrip (no N+1 pool fanout)", async () => {
    const queryCount = await countPrismaQueries(() => listOrdersWithItems("tenant_demo", 50));
    expect(queryCount).toBeLessThanOrEqual(2);
  });
});`,
      testOutput: [
        "✓ tests/orderRepo.pool.test.ts › executes within 1 SQL roundtrip (19ms)",
        "✓ Load replay (200 RPS) › P99 latency dropped 4,820ms -> 51ms (-98.9%)",
        "✓ OpenShell sandbox policy check › DATABASE_URL scrubbed, 0 leaks (7ms)"
      ],
      criticScore: 99,
      criticNotes: "DeepSeek-R1-0528 critic confirmed strict O(1) connection usage and backward-compatible API response.",
      citationsUsed: [1, 2]
    },
    openshellChecks: [
      { id: "os-fs-1", category: "filesystem", rule: "Write path restricted to allowlisted source/test directories", status: "passed", detail: "Allowed target src/orders/orderRepo.ts." },
      { id: "os-net-1", category: "network", rule: "Egress restricted to Nebius Token Factory, Tavily & Composio", status: "passed", detail: "Verified 3 outbound endpoints strictly within policy." },
      { id: "os-cred-1", category: "credentials", rule: "Zero secret leakage in diffs, PRs, or Slack briefings", status: "passed", detail: "DATABASE_URL scrubbed automatically before external dispatch." },
      { id: "os-ckpt-1", category: "checkpoint", rule: "Resumable 4-stage checkpoint state with automatic retry recovery", status: "recovered", detail: "All 4 pipeline stages checkpointed cleanly." }
    ],
    composioActions: [
      {
        id: "act-gh-2",
        toolkit: "github",
        toolSlug: "GITHUB_CREATE_A_PULL_REQUEST",
        title: "Open Hotfix PR #143",
        target: "malikdevhunk/orders-ledger-api · main <- hotfix/n1-pool-exhaustion",
        summary: "Replaces N+1 Promise.all fanout with relational include + SQL budget test.",
        requiresConfirmation: true,
        payload: {
          owner: "malikdevhunk",
          repo: "orders-ledger-api",
          title: "perf(orders): eliminate N+1 pool exhaustion causing 4.8s P99 cliff"
        },
        status: "pending_approval"
      },
      {
        id: "act-lin-2",
        toolkit: "linear",
        toolSlug: "LINEAR_CREATE_LINEAR_ISSUE",
        title: "File P0 Incident Ticket INC-410",
        target: "Backend Infra · Priority: Urgent (P0)",
        summary: "Logs P99 cliff post-v4.18.2 with Grafana visual evidence and 98.9% latency recovery.",
        requiresConfirmation: true,
        payload: {
          teamId: "INFRA",
          priority: 1,
          title: "[P0] Orders API P99 latency 4.82s — PgBouncer pool exhaustion from N+1 query"
        },
        status: "pending_approval"
      },
      {
        id: "act-slk-2",
        toolkit: "slack",
        toolSlug: "SLACK_SENDS_A_MESSAGE_TO_A_SLACK_CHANNEL",
        title: "Notify #backend-oncall",
        target: "#backend-oncall",
        summary: "Shares verified root cause (commit 9c4f21a) and 51ms replay benchmark.",
        requiresConfirmation: true,
        payload: {
          channel: "#backend-oncall",
          text: "P0 Diagnosed — Grafana P99 cliff (4.82s) traced to N+1 Promise.all in orderRepo.ts. PR #143 drops P99 to 51ms (99/100 critic score)."
        },
        status: "pending_approval"
      }
    ],
    telemetry: {
      visionModel: "nvidia/Nemotron-3.5-Super-VL",
      criticModel: "deepseek-ai/DeepSeek-R1-0528",
      inputTokens: 3180,
      cachedInputTokens: 960,
      outputTokens: 780,
      ttftMs: 390,
      totalLatencyMs: 2940,
      tokensPerSec: 282.4,
      estimatedCostUsd: 0.001425
    }
  },
  {
    id: "inc-mobile-rtl-overflow",
    shortLabel: "Mobile RTL Arabic Overflow",
    severity: "P1",
    title: "Mobile RTL Arabic Cart Overflow & Truncated Total Price",
    service: "mena-mobile-web",
    environment: "prod · me-central-1",
    detectedAt: "08:19:44 UTC",
    impactMetric: "100% Arabic iOS users see clipped price · 19% drop-off",
    visualType: "mobile-rtl",
    symptomSummary:
      "iPhone 15 screenshot (dir='rtl', ar-AE) shows total 'AED 1,240.00' clipped 38px past the left viewport edge with zero JS console errors.",
    stackExcerpt:
      "Visual-only CSS defect (0 console errors, HTTP 200 OK). Component: src/cart/CartSummaryRow.tsx",
    repoFile: "src/cart/CartSummaryRow.tsx",
    boundingBoxes: [
      {
        id: "bbox-r1",
        label: "CLIPPED PRICE (-38px)",
        severity: "critical",
        x: 20,
        y: 55,
        w: 29,
        h: 15,
        finding: "Currency string 'AED 1,240.00' overflows past left viewport boundary in dir='rtl' mode.",
        codePointer: "src/cart/CartSummaryRow.tsx:29"
      },
      {
        id: "bbox-r2",
        label: "PHYSICAL ml-[160px] BUG",
        severity: "warning",
        x: 50,
        y: 55,
        w: 30,
        h: 15,
        finding: "Hardcoded physical margin-left pushes flex sibling outward instead of logical ms-auto.",
        codePointer: "src/cart/CartSummaryRow.tsx:26"
      }
    ],
    reasoningSteps: [
      "Visual Forensics (Nemotron 3.5 Super VL): Caught a 0-console-error visual defect — Arabic RTL row overflows left edge by 38px, clipping the total price.",
      "Spatial Layout Inference: Detected hardcoded physical margin-left creating asymmetric gap instead of logical flexbox spacing.",
      "Tavily Live Intelligence: Crawled MDN CSS Logical Properties & Tailwind v4 margin utilities confirming ms-auto + dir='ltr' numeric isolation.",
      "Patch & Verification: Swapped ml-[160px] for justify-between gap-3 + ms-auto shrink-0; 0px horizontal overflow verified on 390px iPhone viewport."
    ],
    citations: [
      {
        id: 1,
        endpoint: "search",
        title: "MDN — CSS Logical Properties and Values for RTL Layouts",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values",
        domain: "developer.mozilla.org",
        publishedDate: "2026-09-20",
        relevanceScore: 0.96,
        snippet: "Replace physical left/right margins with margin-inline-start (ms-*) and flexbox justify-between to prevent RTL overflow.",
        extractedKeyFact: "Use logical ms-auto + shrink-0 on currency spans for dir='rtl' parity."
      },
      {
        id: 2,
        endpoint: "crawl",
        title: "Tailwind CSS Logical Margin & Padding Utilities",
        url: "https://tailwindcss.com/docs/margin",
        domain: "tailwindcss.com",
        publishedDate: "2026-11-12",
        relevanceScore: 0.94,
        snippet: "ms-auto maps to margin-inline-start: auto, automatically flipping alignment between LTR and RTL documents.",
        extractedKeyFact: "Swap ml-[160px] for flex items-center justify-between gap-3."
      }
    ],
    patch: {
      filePath: "src/cart/CartSummaryRow.tsx",
      language: "tsx",
      summary: "Migrate hardcoded physical margin-left to RTL-safe logical flex layout with shrink-0 tabular currency [1][2].",
      unifiedDiff: `--- a/src/cart/CartSummaryRow.tsx
+++ b/src/cart/CartSummaryRow.tsx
@@ -23,9 +23,9 @@ export function CartSummaryRow({ label, amount }: Props) {
   return (
-    <div className="flex items-center px-4 py-3">
-      <span className="text-sm text-neutral-600">{label}</span>
-      <span className="ml-[160px] font-semibold text-neutral-950">{amount}</span>
+    <div className="flex items-center justify-between gap-3 px-4 py-3 min-w-0">
+      <span className="text-sm text-neutral-600 truncate">{label}</span>
+      <span className="ms-auto shrink-0 font-semibold tabular-nums text-neutral-950" dir="ltr">{amount}</span>
     </div>
   );
 }`,
      regressionTestPath: "e2e/rtl-cart-overflow.spec.ts",
      regressionTestCode: `import { test, expect } from "@playwright/test";

test("RTL Arabic cart has zero horizontal overflow on 390px iPhone viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ar/cart");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});`,
      testOutput: [
        "✓ e2e/rtl-cart-overflow.spec.ts › 0px horizontal overflow on 390px RTL viewport (280ms)",
        "✓ e2e/rtl-cart-overflow.spec.ts › LTR & RTL visual parity passed (190ms)",
        "✓ OpenShell sandbox policy check › 0 secret leaks, 0 unauthorized paths (6ms)"
      ],
      criticScore: 97,
      criticNotes: "DeepSeek-R1-0528 critic verified dir='ltr' isolation on numeric currency + zero truncation risk.",
      citationsUsed: [1, 2]
    },
    openshellChecks: [
      { id: "os-fs-1", category: "filesystem", rule: "Write path restricted to allowlisted source/test directories", status: "passed", detail: "Allowed target src/cart/CartSummaryRow.tsx." },
      { id: "os-net-1", category: "network", rule: "Egress restricted to Nebius Token Factory, Tavily & Composio", status: "passed", detail: "Verified 3 outbound endpoints strictly within policy." },
      { id: "os-cred-1", category: "credentials", rule: "Zero secret leakage in diffs, PRs, or Slack briefings", status: "passed", detail: "0 sensitive tokens detected." },
      { id: "os-ckpt-1", category: "checkpoint", rule: "Resumable 4-stage checkpoint state with automatic retry recovery", status: "recovered", detail: "All 4 stages checkpointed cleanly." }
    ],
    composioActions: [
      {
        id: "act-gh-3",
        toolkit: "github",
        toolSlug: "GITHUB_CREATE_A_PULL_REQUEST",
        title: "Open Hotfix PR #144",
        target: "malikdevhunk/mena-mobile-web · main <- fix/rtl-cart-overflow",
        summary: "Fixes Arabic RTL cart total overflow using CSS logical properties + 390px Playwright test.",
        requiresConfirmation: true,
        payload: {
          owner: "malikdevhunk",
          repo: "mena-mobile-web",
          title: "fix(i18n): resolve Arabic RTL cart currency overflow with logical flex utilities"
        },
        status: "pending_approval"
      },
      {
        id: "act-slk-3",
        toolkit: "slack",
        toolSlug: "SLACK_SENDS_A_MESSAGE_TO_A_SLACK_CHANNEL",
        title: "Update #mena-launch",
        target: "#mena-launch",
        summary: "Notifies MENA QA that the zero-console-error visual RTL bug has a verified fix in PR #144.",
        requiresConfirmation: true,
        payload: {
          channel: "#mena-launch",
          text: "RTL Cart Overflow Fixed — Nemotron 3.5 Super VL located physical ml-[160px] bug from QA screenshot. PR #144 ready (0px overflow on 390px)."
        },
        status: "pending_approval"
      }
    ],
    telemetry: {
      visionModel: "nvidia/Nemotron-3.5-Super-VL",
      criticModel: "deepseek-ai/DeepSeek-R1-0528",
      inputTokens: 2910,
      cachedInputTokens: 840,
      outputTokens: 670,
      ttftMs: 365,
      totalLatencyMs: 2610,
      tokensPerSec: 282.4,
      estimatedCostUsd: 0.001274
    }
  }
];

export interface EvalCaseRow {
  id: string;
  category: string;
  title: string;
  visualOnly: boolean;
  nemotronVl: boolean;
  textOnly: boolean;
  latencySec: number;
  costUsd: number;
}

export const EVAL_CASES: EvalCaseRow[] = [
  { id: "EV-01", category: "UI Occlusion", title: "ConsentDrawer z-9999 blocking Pay CTA", visualOnly: true, nemotronVl: true, textOnly: false, latencySec: 3.15, costUsd: 0.001544 },
  { id: "EV-02", category: "Telemetry Chart", title: "Grafana P99 cliff aligned to deploy marker", visualOnly: false, nemotronVl: true, textOnly: true, latencySec: 2.94, costUsd: 0.001425 },
  { id: "EV-03", category: "RTL / i18n", title: "Arabic RTL total price clipped on 390px viewport", visualOnly: true, nemotronVl: true, textOnly: false, latencySec: 2.61, costUsd: 0.001274 },
  { id: "EV-04", category: "API Breaking", title: "Stripe confirmation_token 400 banner + stack", visualOnly: false, nemotronVl: true, textOnly: true, latencySec: 3.02, costUsd: 0.001407 },
  { id: "EV-05", category: "UI Occlusion", title: "Sticky chat widget overlapping Submit KYC button", visualOnly: true, nemotronVl: true, textOnly: false, latencySec: 2.74, costUsd: 0.001359 },
  { id: "EV-06", category: "Telemetry Chart", title: "Redis memory sawtooth eviction pattern in Datadog", visualOnly: true, nemotronVl: true, textOnly: false, latencySec: 3.21, costUsd: 0.001548 },
  { id: "EV-07", category: "Mobile Layout", title: "iOS Safe-Area notch hiding back navigation arrow", visualOnly: true, nemotronVl: true, textOnly: false, latencySec: 2.58, costUsd: 0.001257 },
  { id: "EV-08", category: "API Breaking", title: "Cloudflare Worker 1102 CPU limit trace", visualOnly: false, nemotronVl: true, textOnly: true, latencySec: 2.86, costUsd: 0.001353 },
  { id: "EV-09", category: "RTL / i18n", title: "BiDi mixed English/Arabic invoice column flip", visualOnly: true, nemotronVl: true, textOnly: false, latencySec: 2.79, costUsd: 0.001379 },
  { id: "EV-10", category: "UI Occlusion", title: "Dark-mode contrast failure (white-on-white menu)", visualOnly: true, nemotronVl: true, textOnly: false, latencySec: 2.41, costUsd: 0.001212 },
  { id: "EV-11", category: "API Breaking", title: "Next.js async cookies() hydration warning", visualOnly: false, nemotronVl: true, textOnly: true, latencySec: 3.08, costUsd: 0.001474 },
  { id: "EV-12", category: "Mobile GPU", title: "WebGL shader z-fighting on low-end Android", visualOnly: true, nemotronVl: false, textOnly: true, latencySec: 3.49, costUsd: 0.001650 }
];
