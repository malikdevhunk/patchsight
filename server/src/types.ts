export type ExecutionMode = "live" | "replay";

export interface BoundingBox {
  id: string;
  label: string;
  severity: "critical" | "warning" | "info";
  /** Percentage coordinates (0-100) relative to incident visual canvas */
  x: number;
  y: number;
  w: number;
  h: number;
  finding: string;
  codePointer: string;
}

export interface NebiusTelemetry {
  provider: "Nebius Token Factory";
  baseUrl: string;
  visionModel: string;
  criticModel: string;
  mode: ExecutionMode;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  ttftMs: number;
  totalLatencyMs: number;
  tokensPerSec: number;
  estimatedCostUsd: number;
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
  status: "pending_approval" | "executed" | "skipped" | "failed";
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
  slug: string;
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
  tavilyQueries: {
    searchQuery: string;
    extractUrls: string[];
    crawlBaseUrl: string;
  };
  citations: TavilyCitation[];
  patch: PatchProposal;
  openshellChecks: OpenShellCheck[];
  composioActions: ComposioActionItem[];
  telemetry: Omit<NebiusTelemetry, "mode" | "baseUrl">;
}

export interface DiagnosisRequest {
  scenarioId?: string;
  customImageBase64?: string;
  customSymptom?: string;
  customRepoContext?: string;
  apiKeys?: {
    nebiusApiKey?: string;
    tavilyApiKey?: string;
    composioApiKey?: string;
  };
}

export interface DiagnosisResult {
  runId: string;
  startedAt: string;
  completedAt: string;
  scenarioId: string;
  title: string;
  severity: "P0" | "P1";
  service: string;
  impactMetric: string;
  visualType: IncidentScenario["visualType"] | "custom-upload";
  boundingBoxes: BoundingBox[];
  reasoningSteps: string[];
  citations: TavilyCitation[];
  patch: PatchProposal;
  openshellChecks: OpenShellCheck[];
  composioActions: ComposioActionItem[];
  telemetry: NebiusTelemetry;
  tavilyMode: ExecutionMode;
  composioMode: ExecutionMode;
}
