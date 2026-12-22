import express from "express";
import cors from "cors";
import { z } from "zod";
import { INCIDENT_SCENARIOS } from "./scenarios/presets.js";
import { runAutonomousDiagnosis } from "./orchestrator.js";
import { ComposioActionClient } from "./clients/composio.js";
import { computeBenchmarkSummary } from "./eval/benchmark.js";
import { NEBIUS_BASE_URL, NEBIUS_VISION_MODEL, NEBIUS_CRITIC_MODEL } from "./clients/nebius.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "12mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "patchsight-server",
    nebius: {
      baseUrl: NEBIUS_BASE_URL,
      visionModel: NEBIUS_VISION_MODEL,
      criticModel: NEBIUS_CRITIC_MODEL,
      liveConfigured: Boolean(process.env.NEBIUS_API_KEY)
    },
    tavily: { liveConfigured: Boolean(process.env.TAVILY_API_KEY) },
    composio: { liveConfigured: Boolean(process.env.COMPOSIO_API_KEY) }
  });
});

app.get("/api/scenarios", (_req, res) => {
  res.json({ scenarios: INCIDENT_SCENARIOS });
});

const diagnoseSchema = z.object({
  scenarioId: z.string().optional(),
  customImageBase64: z.string().optional(),
  customSymptom: z.string().optional(),
  apiKeys: z
    .object({
      nebiusApiKey: z.string().optional(),
      tavilyApiKey: z.string().optional(),
      composioApiKey: z.string().optional()
    })
    .optional()
});

app.post("/api/diagnose", async (req, res) => {
  const parsed = diagnoseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request payload", details: parsed.error.flatten() });
    return;
  }
  try {
    const result = await runAutonomousDiagnosis(parsed.data);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Diagnosis failed" });
  }
});

const executeActionSchema = z.object({
  action: z.any(),
  confirmedByUser: z.boolean(),
  composioApiKey: z.string().optional(),
  entityId: z.string().optional()
});

app.post("/api/composio/execute", async (req, res) => {
  const parsed = executeActionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid Composio action request" });
    return;
  }
  try {
    const client = new ComposioActionClient(parsed.data.composioApiKey, parsed.data.entityId);
    const executed = await client.executeAction({
      action: parsed.data.action,
      confirmedByUser: parsed.data.confirmedByUser,
      entityId: parsed.data.entityId
    });
    res.json(executed);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Composio execution failed" });
  }
});

app.get("/api/eval", (_req, res) => {
  res.json(computeBenchmarkSummary());
});

const port = Number(process.env.PORT || 8787);
app.listen(port, () => {
  console.log(`PatchSight server listening on http://localhost:${port}`);
});
