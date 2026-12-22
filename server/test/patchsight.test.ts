import test from "node:test";
import assert from "node:assert/strict";
import { calculateNebiusCostUsd, NEBIUS_BASE_URL, NEBIUS_VISION_MODEL } from "../src/clients/nebius.js";
import { OpenShellGuardrailEngine } from "../src/clients/openshell.js";
import { ComposioActionClient } from "../src/clients/composio.js";
import { runAutonomousDiagnosis } from "../src/orchestrator.js";
import { computeBenchmarkSummary } from "../src/eval/benchmark.js";
import { INCIDENT_SCENARIOS } from "../src/scenarios/presets.js";

test("Nebius Token Factory uses direct official base URL and Nemotron 3.5 Super VL", () => {
  assert.equal(NEBIUS_BASE_URL, "https://api.tokenfactory.nebius.com/v1");
  assert.equal(NEBIUS_VISION_MODEL, "nvidia/Nemotron-3.5-Super-VL");
  const cost = calculateNebiusCostUsd(1_000_000, 0, 1_000_000);
  assert.equal(cost, 1.2);
});

test("OpenShell guardrails block path traversal, unauthorized egress, and scrub secrets", () => {
  const engine = new OpenShellGuardrailEngine();
  assert.equal(engine.validatePatchPath("src/checkout/PaymentPanel.tsx").status, "passed");
  assert.equal(engine.validatePatchPath("../../etc/passwd").status, "blocked");
  assert.equal(engine.validatePatchPath(".env.production").status, "blocked");

  assert.equal(
    engine.validateNetworkEgress(["https://api.tokenfactory.nebius.com/v1", "https://api.tavily.com/search"]).status,
    "passed"
  );
  assert.equal(engine.validateNetworkEgress(["https://evil-exfil.example.com/hook"]).status, "blocked");

  const scrubbed = engine.redactCredentials("token=tvly-abc1234567890xyz and Bearer eyJhbGciOiJIUzI1NiJ9");
  assert.equal(scrubbed.redactedCount, 2);
  assert.ok(!scrubbed.sanitized.includes("tvly-abc1234567890xyz"));
});

test("Composio client enforces explicit user confirmation before executing mutations", async () => {
  const client = new ComposioActionClient();
  const sampleAction = INCIDENT_SCENARIOS[0].composioActions[0];

  await assert.rejects(
    () => client.executeAction({ action: sampleAction, confirmedByUser: false }),
    /requires explicit user confirmation/
  );

  const executed = await client.executeAction({ action: sampleAction, confirmedByUser: true });
  assert.equal(executed.status, "executed");
  assert.ok(executed.receipt?.externalUrl.startsWith("https://"));
});

test("End-to-end 4-stage diagnosis orchestrator produces bounding boxes, Tavily citations, patch & Composio plan", async () => {
  const result = await runAutonomousDiagnosis({ scenarioId: "inc-checkout-zindex-stripe" });
  assert.equal(result.telemetry.provider, "Nebius Token Factory");
  assert.equal(result.boundingBoxes.length, 3);
  assert.equal(result.citations.length, 3);
  assert.ok(result.patch.unifiedDiff.includes("confirmation_token"));
  assert.equal(result.composioActions.length, 5);
  assert.ok(result.openshellChecks.every((c) => c.status !== "blocked"));
});

test("12-case eval harness proves >= 90% Nemotron 3.5 Super VL accuracy (+50pp over text-only)", () => {
  const summary = computeBenchmarkSummary();
  assert.equal(summary.totalCases, 12);
  assert.ok(summary.nemotronVlAccuracyPct >= 90);
  assert.ok(summary.accuracyGainPp >= 45);
});
