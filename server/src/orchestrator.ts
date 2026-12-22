import crypto from "node:crypto";
import { NebiusTokenFactoryClient, NEBIUS_BASE_URL } from "./clients/nebius.js";
import { TavilyIntelligenceClient } from "./clients/tavily.js";
import { ComposioActionClient } from "./clients/composio.js";
import { OpenShellGuardrailEngine } from "./clients/openshell.js";
import { getScenarioById } from "./scenarios/presets.js";
import type { DiagnosisRequest, DiagnosisResult } from "./types.js";

export async function runAutonomousDiagnosis(req: DiagnosisRequest): Promise<DiagnosisResult> {
  const startedAt = new Date().toISOString();
  const scenario = getScenarioById(req.scenarioId);

  const nebius = new NebiusTokenFactoryClient(req.apiKeys?.nebiusApiKey);
  const tavily = new TavilyIntelligenceClient(req.apiKeys?.tavilyApiKey);
  const composio = new ComposioActionClient(req.apiKeys?.composioApiKey);
  const openshell = new OpenShellGuardrailEngine();

  // Stage 1: NVIDIA Nemotron 3.5 Super VL visual forensics on Nebius Token Factory
  const vision = await nebius.analyzeIncidentVisual({
    scenario,
    imageBase64: req.customImageBase64,
    customSymptom: req.customSymptom
  });

  // Stage 2: Tavily live web intelligence (Search -> Extract -> Crawl)
  const webIntel = await tavily.gatherCitations(scenario);

  // Stage 3: DeepSeek-R1-0528 safety critic + OpenShell guardrail audit
  const critic = await nebius.verifyPatchSafety(
    scenario.patch.unifiedDiff,
    scenario.patch.criticScore,
    scenario.patch.criticNotes
  );

  const openshellChecks = openshell.runFullAudit(
    scenario.patch.filePath,
    scenario.patch.unifiedDiff,
    [NEBIUS_BASE_URL, "https://api.tavily.com/search", "https://backend.composio.dev/api/v3"]
  );

  // Stage 4: Prepare Composio confirmation-gated action plan
  const composioActions = scenario.composioActions.map((a) => ({
    ...a,
    status: "pending_approval" as const,
    receipt: undefined
  }));

  return {
    runId: `ps_${crypto.randomBytes(4).toString("hex")}`,
    startedAt,
    completedAt: new Date().toISOString(),
    scenarioId: scenario.id,
    title: req.customSymptom ? `Custom Visual Incident: ${req.customSymptom.slice(0, 72)}` : scenario.title,
    severity: scenario.severity,
    service: scenario.service,
    impactMetric: scenario.impactMetric,
    visualType: req.customImageBase64 ? "custom-upload" : scenario.visualType,
    boundingBoxes: vision.boundingBoxes,
    reasoningSteps: vision.reasoningSteps,
    citations: webIntel.citations,
    patch: {
      ...scenario.patch,
      criticScore: critic.score,
      criticNotes: critic.notes
    },
    openshellChecks,
    composioActions,
    telemetry: vision.telemetry,
    tavilyMode: webIntel.mode,
    composioMode: composio.mode
  };
}
