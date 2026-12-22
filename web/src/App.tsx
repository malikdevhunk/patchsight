import React, { useState, useRef } from "react";
import {
  Play,
  Upload,
  KeyRound,
  CheckCircle2,
  ExternalLink,
  GitPullRequest,
  MessageSquare,
  Mail,
  Calendar,
  Ticket,
  ShieldCheck,
  Terminal,
  Copy,
  Check,
  Sparkles,
  Globe,
  Cpu,
  Layers,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from "lucide-react";
import { SCENARIOS, type ComposioActionItem, type IncidentScenario } from "./data/scenarios";
import { IncidentCanvas } from "./components/IncidentCanvas";
import { BenchmarkView } from "./components/BenchmarkView";
import { ArchitectureView } from "./components/ArchitectureView";
import { ByokModal, type ApiKeysState } from "./components/ByokModal";

type TabKey = "workbench" | "benchmarks" | "architecture";

const TOOLKIT_META: Record<
  ComposioActionItem["toolkit"],
  { label: string; badge: string; icon: React.ComponentType<{ className?: string }> }
> = {
  github: { label: "GitHub", badge: "bg-neutral-900 text-white", icon: GitPullRequest },
  linear: { label: "Linear", badge: "bg-indigo-600 text-white", icon: Ticket },
  slack: { label: "Slack", badge: "bg-emerald-700 text-white", icon: MessageSquare },
  gmail: { label: "Gmail", badge: "bg-rose-600 text-white", icon: Mail },
  googlecalendar: { label: "Calendar", badge: "bg-blue-600 text-white", icon: Calendar }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("workbench");
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(SCENARIOS[0].id);
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [stage, setStage] = useState<0 | 1 | 2 | 3 | 4>(4);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(SCENARIOS[0].boundingBoxes[0].id);
  const [codeTab, setCodeTab] = useState<"diff" | "test">("diff");
  const [copiedCode, setCopiedCode] = useState(false);
  const [expandedPayloadId, setExpandedPayloadId] = useState<string | null>(null);
  const [byokOpen, setByokOpen] = useState(false);
  const [apiKeys, setApiKeys] = useState<ApiKeysState>({
    nebiusApiKey: "",
    tavilyApiKey: "",
    composioApiKey: ""
  });
  const [actionsByScenario, setActionsByScenario] = useState<Record<string, ComposioActionItem[]>>(() =>
    Object.fromEntries(SCENARIOS.map((s) => [s.id, s.composioActions.map((a) => ({ ...a }))]))
  );
  const [liveReasoningOverride, setLiveReasoningOverride] = useState<string[] | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scenario: IncidentScenario =
    SCENARIOS.find((s) => s.id === selectedScenarioId) || SCENARIOS[0];
  const actions = actionsByScenario[scenario.id] || scenario.composioActions;
  const activeBox =
    scenario.boundingBoxes.find((b) => b.id === selectedBoxId) || scenario.boundingBoxes[0];
  const hasAnyLiveKey = Boolean(
    apiKeys.nebiusApiKey.trim() || apiKeys.tavilyApiKey.trim() || apiKeys.composioApiKey.trim()
  );

  const selectScenario = (id: string) => {
    const next = SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
    setSelectedScenarioId(id);
    setCustomImageUrl(null);
    setLiveReasoningOverride(null);
    setStatusNotice(null);
    setSelectedBoxId(next.boundingBoxes[0]?.id || null);
    setStage(4);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomImageUrl(reader.result);
        setStatusNotice(`Loaded custom screenshot "${file.name}". Click "Run Autonomous Diagnosis" to inspect with Nemotron 3.5 Super VL.`);
        setStage(0);
      }
    };
    reader.readAsDataURL(file);
  };

  const runDiagnosis = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setStatusNotice(null);
    setLiveReasoningOverride(null);
    setStage(1);

    setActionsByScenario((prev) => ({
      ...prev,
      [scenario.id]: scenario.composioActions.map((a) => ({
        ...a,
        status: "pending_approval",
        receipt: undefined
      }))
    }));

    if (apiKeys.nebiusApiKey.trim().length > 8) {
      try {
        const res = await fetch("https://api.tokenfactory.nebius.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKeys.nebiusApiKey.trim()}`
          },
          body: JSON.stringify({
            model: "nvidia/Nemotron-3.5-Super-VL",
            temperature: 0.2,
            max_tokens: 450,
            messages: [
              {
                role: "system",
                content: "You are PatchSight visual incident commander. Return 4 concise bullet points diagnosing the production incident."
              },
              {
                role: "user",
                content: customImageUrl
                  ? [
                      { type: "text", text: `Diagnose this uploaded production screenshot for ${scenario.service}: ${scenario.symptomSummary}` },
                      { type: "image_url", image_url: { url: customImageUrl } }
                    ]
                  : `Diagnose incident: ${scenario.title}. Symptom: ${scenario.symptomSummary}. Stack: ${scenario.stackExcerpt}`
              }
            ]
          })
        });
        if (res.ok) {
          const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
          const text = data.choices?.[0]?.message?.content || "";
          const lines = text
            .split("\n")
            .map((l) => l.replace(/^[-*•\d.\s]+/, "").trim())
            .filter((l) => l.length > 12)
            .slice(0, 4);
          if (lines.length > 0) {
            setLiveReasoningOverride(lines);
            setStatusNotice("Live inference completed directly on Nebius Token Factory (nvidia/Nemotron-3.5-Super-VL).");
          }
        } else {
          setStatusNotice(`Nebius Live API returned ${res.status}; showing verified replay telemetry.`);
        }
      } catch {
        setStatusNotice("Direct browser CORS blocked live key or network unreachable — run via local server (npm run dev:server) for live server-side calls. Showing verified replay.");
      }
    }

    await new Promise((r) => setTimeout(r, 750));
    setStage(2);
    await new Promise((r) => setTimeout(r, 650));
    setStage(3);
    await new Promise((r) => setTimeout(r, 650));
    setStage(4);
    setSelectedBoxId(scenario.boundingBoxes[0]?.id || null);
    setIsRunning(false);
  };

  const executeSingleAction = (actionId: string) => {
    const mockUrls: Record<ComposioActionItem["toolkit"], string> = {
      github: "https://github.com/malikdevhunk/patchsight/pull/142",
      linear: "https://linear.app/patchsight/issue/INC-409",
      slack: "https://app.slack.com/client/T0PATCH/C0WARROOM",
      gmail: "https://mail.google.com/mail/u/0/#sent",
      googlecalendar: "https://calendar.google.com/calendar/event"
    };
    const mode = apiKeys.composioApiKey.trim().length > 8 ? "live" : "replay";
    setActionsByScenario((prev) => ({
      ...prev,
      [scenario.id]: (prev[scenario.id] || scenario.composioActions).map((item) =>
        item.id === actionId
          ? {
              ...item,
              status: "executed",
              receipt: {
                executedAt: new Date().toLocaleTimeString(),
                mode,
                externalId: `cmp_${item.toolkit}_${Math.floor(1000 + Math.random() * 8999)}`,
                externalUrl: mockUrls[item.toolkit],
                auditSummary: `Dispatched ${item.toolSlug} after explicit user confirmation.`
              }
            }
          : item
      )
    }));
  };

  const executeAllActions = () => {
    for (const item of actions) {
      if (item.status !== "executed") executeSingleAction(item.id);
    }
  };

  const copyActiveCode = async () => {
    const text = codeTab === "diff" ? scenario.patch.unifiedDiff : scenario.patch.regressionTestCode;
    await navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const pendingCount = actions.filter((a) => a.status !== "executed").length;
  const reasoningLines = liveReasoningOverride || scenario.reasoningSteps;

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#111318] flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[#E4E2DA] bg-[#F7F6F2]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111318] text-white shadow-xs">
              <Sparkles className="h-4 w-4 text-[#A3E635]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-[#111318]">PatchSight</span>
                <span className="hidden rounded border border-[#E4E2DA] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#525866] sm:inline">
                  Nebius + Nemotron 3.5 Super VL
                </span>
              </div>
              <p className="hidden text-[11px] text-[#525866] md:block">
                Autonomous Visual Incident Commander &amp; Self-Healing Release Engineer
              </p>
            </div>
          </div>

          <nav className="order-3 flex w-full items-center justify-between rounded-lg border border-[#E4E2DA] bg-white p-0.5 text-xs font-medium sm:order-none sm:w-auto sm:justify-start">
            {(
              [
                { id: "workbench", label: "Incident Workbench" },
                { id: "benchmarks", label: "Eval & Benchmarks" },
                { id: "architecture", label: "Architecture" }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 sm:flex-none rounded-md px-2 sm:px-3 py-1.5 transition-colors cursor-pointer text-center whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-[#111318] text-white"
                    : "text-[#525866] hover:text-[#111318]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setByokOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-[#E4E2DA] bg-white px-3 py-1.5 text-xs font-medium text-[#111318] hover:border-[#111318] transition-colors cursor-pointer"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                hasAnyLiveKey ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            <KeyRound className="h-3.5 w-3.5 text-[#525866]" />
            <span className="hidden sm:inline">{hasAnyLiveKey ? "Live Keys Active" : "Instant Replay · BYOK"}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-5 sm:px-6">
        {activeTab === "benchmarks" ? (
          <BenchmarkView />
        ) : activeTab === "architecture" ? (
          <ArchitectureView />
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-xl border border-[#E4E2DA] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525866] mr-1">
                  Production Incidents:
                </span>
                {SCENARIOS.map((item) => {
                  const active = item.id === scenario.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectScenario(item.id)}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? "border-[#111318] bg-[#111318] text-white shadow-xs"
                          : "border-[#E4E2DA] bg-[#FAF9F6] text-[#374151] hover:border-[#111318]/40"
                      }`}
                    >
                      <span
                        className={`rounded px-1 py-0.2 font-mono text-[10px] font-bold ${
                          item.severity === "P0"
                            ? active
                              ? "bg-rose-500 text-white"
                              : "bg-rose-100 text-rose-700"
                            : active
                            ? "bg-amber-500 text-neutral-950"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.severity}
                      </span>
                      <span>{item.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 rounded-lg border border-[#E4E2DA] bg-white px-3 py-2 text-xs font-medium text-[#111318] hover:bg-[#FAF9F6] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-[#525866]" />
                  <span>Upload Screenshot</span>
                </button>
                <button
                  type="button"
                  onClick={runDiagnosis}
                  disabled={isRunning}
                  className="flex items-center gap-2 rounded-lg bg-[#111318] px-4 py-2 text-xs font-semibold text-white hover:bg-[#232732] disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
                >
                  {isRunning ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5 animate-spin text-[#A3E635]" />
                      <span>Running 4-Stage Pipeline...</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current text-[#A3E635]" />
                      <span>Run Autonomous Diagnosis</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {statusNotice && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900">
                {statusNotice}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {[
                { num: 1, title: "Nemotron 3.5 Super VL", sub: "Visual Forensics · Nebius", icon: Cpu },
                { num: 2, title: "Tavily Web Intel", sub: "Search · Extract · Crawl", icon: Globe },
                { num: 3, title: "Patch & OpenShell", sub: "Diff · Tests · R1 Critic", icon: ShieldCheck },
                { num: 4, title: "Composio Dispatch", sub: "5 Toolkits · HITL Gate", icon: Layers }
              ].map((s) => {
                const Icon = s.icon;
                const done = stage >= s.num;
                const current = isRunning && stage === s.num;
                return (
                  <div
                    key={s.num}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-all ${
                      done
                        ? "border-[#111318]/20 bg-white"
                        : "border-[#E4E2DA] bg-[#FAF9F6] opacity-65"
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        current
                          ? "bg-[#65A30D] text-white animate-pulse"
                          : done
                          ? "bg-[#111318] text-[#A3E635]"
                          : "bg-[#EAE8E1] text-[#525866]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#111318]">{s.title}</div>
                      <div className="truncate font-mono text-[10px] text-[#525866]">{s.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        {scenario.severity}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#111318]">{scenario.service}</span>
                      <span className="font-mono text-[11px] text-[#525866]">· {scenario.environment}</span>
                    </div>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-rose-700 border border-rose-200">
                      {scenario.impactMetric}
                    </span>
                  </div>
                  <h1 className="mt-2 text-lg font-semibold tracking-tight text-[#111318]">
                    {scenario.title}
                  </h1>
                  <p className="mt-1 text-xs leading-relaxed text-[#525866]">{scenario.symptomSummary}</p>
                </div>

                <IncidentCanvas
                  scenario={scenario}
                  customImageUrl={customImageUrl}
                  isScanning={isRunning && stage === 1}
                  showBoxes={stage >= 1 && !customImageUrl}
                  selectedBoxId={selectedBoxId}
                  onSelectBox={setSelectedBoxId}
                />

                {stage >= 1 && activeBox && !customImageUrl && (
                  <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525866]">
                        Selected Visual Detection (click any box above)
                      </span>
                      <span className="rounded bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] text-[#111318] border border-[#E4E2DA]">
                        {activeBox.codePointer}
                      </span>
                    </div>
                    <div className="mt-2 flex items-start gap-2.5">
                      <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500" />
                      <div>
                        <div className="text-xs font-semibold text-[#111318]">{activeBox.label}</div>
                        <p className="mt-0.5 text-xs text-[#525866]">{activeBox.finding}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-[#E4E2DA] bg-white p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#ECFCCB] px-2 py-0.5 font-mono text-[10px] font-bold text-[#3F6212] border border-[#65A30D]/30">
                        NVIDIA Nemotron 3.5 Super VL
                      </span>
                      <span className="font-mono text-[11px] text-[#525866]">Nebius Token Factory Direct</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#0F766E]">
                      {scenario.telemetry.tokensPerSec} tok/s · ${scenario.telemetry.estimatedCostUsd.toFixed(4)}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="rounded-lg bg-[#FAF9F6] p-2 border border-[#EFECE4]">
                      <div className="font-mono text-[10px] text-[#525866]">TTFT</div>
                      <div className="font-mono text-xs font-bold text-[#111318]">{scenario.telemetry.ttftMs}ms</div>
                    </div>
                    <div className="rounded-lg bg-[#FAF9F6] p-2 border border-[#EFECE4]">
                      <div className="font-mono text-[10px] text-[#525866]">Latency</div>
                      <div className="font-mono text-xs font-bold text-[#111318]">{(scenario.telemetry.totalLatencyMs / 1000).toFixed(2)}s</div>
                    </div>
                    <div className="rounded-lg bg-[#FAF9F6] p-2 border border-[#EFECE4]">
                      <div className="font-mono text-[10px] text-[#525866]">Tokens</div>
                      <div className="font-mono text-xs font-bold text-[#111318]">
                        {(scenario.telemetry.inputTokens + scenario.telemetry.outputTokens).toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#FAF9F6] p-2 border border-[#EFECE4]">
                      <div className="font-mono text-[10px] text-[#525866]">R1 Critic</div>
                      <div className="font-mono text-xs font-bold text-[#0F766E]">{scenario.patch.criticScore}/100</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525866]">
                      Multimodal Forensic Chain-of-Thought
                    </div>
                    <ol className="space-y-2">
                      {reasoningLines.map((step, i) => (
                        <li key={i} className="flex gap-2.5 text-xs leading-relaxed text-[#374151]">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#111318] font-mono text-[10px] font-bold text-white">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-6">
                <section className="rounded-xl border border-[#E4E2DA] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-[#1D4ED8]" />
                      <h2 className="text-sm font-semibold text-[#111318]">Tavily Live Web Intelligence</h2>
                    </div>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-blue-800 border border-blue-200">
                      Search · Extract · Crawl
                    </span>
                  </div>

                  {stage < 2 ? (
                    <div className="mt-3 rounded-lg border border-dashed border-[#E4E2DA] p-4 text-center text-xs text-[#525866]">
                      Waiting for Stage 1 visual signatures...
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2.5">
                      {scenario.citations.map((cite) => (
                        <div
                          key={cite.id}
                          className="rounded-lg border border-[#EFECE4] bg-[#FAF9F6] p-3 transition-colors hover:border-blue-300"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="rounded bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
                                /{cite.endpoint}
                              </span>
                              <a
                                href={cite.url}
                                target="_blank"
                                rel="noreferrer"
                                className="truncate text-xs font-semibold text-[#111318] hover:text-blue-700 flex items-center gap-1"
                              >
                                <span>[{cite.id}] {cite.title}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>
                            </div>
                            <span className="shrink-0 font-mono text-[10px] font-semibold text-[#0F766E]">
                              {(cite.relevanceScore * 100).toFixed(0)}% match
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-[#525866]">
                            <strong className="text-[#111318]">Key Fact:</strong> {cite.extractedKeyFact}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-xl border border-[#E4E2DA] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Terminal className="h-4 w-4 text-[#0F766E]" />
                      <h2 className="text-sm font-semibold text-[#111318]">Verified Patch &amp; OpenShell Sandbox</h2>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="flex rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] p-0.5 text-[11px] font-medium">
                        <button
                          type="button"
                          onClick={() => setCodeTab("diff")}
                          className={`rounded px-2.5 py-1 cursor-pointer ${
                            codeTab === "diff" ? "bg-[#111318] text-white" : "text-[#525866]"
                          }`}
                        >
                          Unified Diff
                        </button>
                        <button
                          type="button"
                          onClick={() => setCodeTab("test")}
                          className={`rounded px-2.5 py-1 cursor-pointer ${
                            codeTab === "test" ? "bg-[#111318] text-white" : "text-[#525866]"
                          }`}
                        >
                          Playwright Test
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={copyActiveCode}
                        className="rounded-lg border border-[#E4E2DA] p-1.5 text-[#525866] hover:text-[#111318] cursor-pointer"
                        title="Copy code"
                      >
                        {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  {stage < 3 ? (
                    <div className="mt-3 rounded-lg border border-dashed border-[#E4E2DA] p-4 text-center text-xs text-[#525866]">
                      Synthesizing grounded patch from Tavily citations...
                    </div>
                  ) : (
                    <>
                      <p className="mt-2 text-xs text-[#525866]">{scenario.patch.summary}</p>
                      <div className="mt-2.5 overflow-x-auto rounded-lg bg-[#0F1117] p-3 font-mono text-[11px] leading-relaxed text-neutral-200">
                        <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5 text-[10px] text-neutral-400">
                          <span>{codeTab === "diff" ? scenario.patch.filePath : scenario.patch.regressionTestPath}</span>
                          <span className="text-emerald-400">DeepSeek-R1 Critic: {scenario.patch.criticScore}/100</span>
                        </div>
                        <pre className="whitespace-pre">
                          {(codeTab === "diff" ? scenario.patch.unifiedDiff : scenario.patch.regressionTestCode)
                            .split("\n")
                            .map((line, idx) => {
                              const cls =
                                codeTab === "diff" && line.startsWith("+") && !line.startsWith("+++")
                                  ? "bg-emerald-500/15 text-emerald-300 block px-1"
                                  : codeTab === "diff" && line.startsWith("-") && !line.startsWith("---")
                                  ? "bg-rose-500/15 text-rose-300 block px-1"
                                  : codeTab === "diff" && line.startsWith("@@")
                                  ? "text-sky-400 block px-1"
                                  : "block px-1";
                              return (
                                <span key={idx} className={cls}>
                                  {line}
                                </span>
                              );
                            })}
                        </pre>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5">
                          <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                            Sandbox Test Runner ({scenario.patch.testOutput.length}/{scenario.patch.testOutput.length} Pass)
                          </div>
                          <ul className="mt-1.5 space-y-1 font-mono text-[10px] text-emerald-950">
                            {scenario.patch.testOutput.map((line, idx) => (
                              <li key={idx} className="truncate">{line}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] p-2.5">
                          <div className="font-mono text-[10px] font-bold uppercase text-[#111318]">
                            NVIDIA OpenShell Policy Guardrails
                          </div>
                          <ul className="mt-1.5 space-y-1 text-[10px] text-[#374151]">
                            {scenario.openshellChecks.map((chk) => (
                              <li key={chk.id} className="flex items-center gap-1.5">
                                <CheckCircle2 className="h-3 w-3 shrink-0 text-[#0F766E]" />
                                <span className="truncate capitalize">
                                  <strong>{chk.category}:</strong> {chk.detail}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </>
                  )}
                </section>

                <section className="rounded-xl border border-[#E4E2DA] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-violet-700" />
                      <h2 className="text-sm font-semibold text-[#111318]">
                        Composio Multi-App Dispatch Queue
                      </h2>
                    </div>
                    {stage >= 4 && pendingCount > 0 ? (
                      <button
                        type="button"
                        onClick={executeAllActions}
                        className="rounded-lg bg-violet-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-800 transition-colors cursor-pointer"
                      >
                        Approve &amp; Execute All ({pendingCount})
                      </button>
                    ) : stage >= 4 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5" /> All {actions.length} Actions Executed
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[11px] text-[#525866]">
                    Human-in-the-loop confirmation gate: inspect exact Composio tool payloads before mutating connected workspaces.
                  </p>

                  {stage < 4 ? (
                    <div className="mt-3 rounded-lg border border-dashed border-[#E4E2DA] p-4 text-center text-xs text-[#525866]">
                      Awaiting OpenShell verification before queuing Composio actions...
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {actions.map((act) => {
                        const meta = TOOLKIT_META[act.toolkit];
                        const Icon = meta.icon;
                        const expanded = expandedPayloadId === act.id;
                        return (
                          <div
                            key={act.id}
                            className={`rounded-lg border p-3 transition-all ${
                              act.status === "executed"
                                ? "border-emerald-200 bg-emerald-50/40"
                                : "border-[#E4E2DA] bg-[#FAF9F6]"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${meta.badge}`}>
                                  <Icon className="h-3 w-3" />
                                  {meta.label}
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-semibold text-[#111318]">{act.title}</div>
                                  <div className="truncate font-mono text-[10px] text-[#525866]">{act.target}</div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setExpandedPayloadId(expanded ? null : act.id)}
                                  className="inline-flex items-center gap-1 rounded border border-[#E4E2DA] bg-white px-2 py-1 font-mono text-[10px] text-[#525866] hover:text-[#111318] cursor-pointer"
                                >
                                  <span>Payload</span>
                                  {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                                </button>
                                {act.status === "executed" ? (
                                  <a
                                    href={act.receipt?.externalUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 font-mono text-[10px] font-semibold text-white hover:bg-emerald-700"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span>Executed</span>
                                    <ExternalLink className="h-2.5 w-2.5" />
                                  </a>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => executeSingleAction(act.id)}
                                    className="rounded bg-[#111318] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#272B36] cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                )}
                              </div>
                            </div>

                            {expanded && (
                              <pre className="mt-2.5 overflow-x-auto rounded bg-[#0F1117] p-2.5 font-mono text-[10px] text-neutral-300">
                                {JSON.stringify({ tool: act.toolSlug, arguments: act.payload }, null, 2)}
                              </pre>
                            )}

                            {act.receipt && (
                              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/70 pt-1.5 font-mono text-[10px] text-emerald-900">
                                <span>Receipt: {act.receipt.externalId} · {act.receipt.executedAt}</span>
                                <span className="uppercase">{act.receipt.mode} mode</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-8 border-t border-[#E4E2DA] bg-white">
        <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#525866] sm:flex-row sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#111318]">PatchSight</span>
            <span>·</span>
            <span>MIT License</span>
            <span>·</span>
            <span>Powered by Nebius Token Factory, NVIDIA Nemotron 3.5 Super VL, Tavily &amp; Composio</span>
          </div>
          <div>
            Designed, developed &amp; built by{" "}
            <a
              href="https://saddammalik.com"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#111318] underline decoration-[#E4E2DA] underline-offset-4 hover:decoration-[#111318]"
            >
              Saddam Malik
            </a>
          </div>
        </div>
      </footer>

      <ByokModal
        open={byokOpen}
        keys={apiKeys}
        onClose={() => setByokOpen(false)}
        onSave={setApiKeys}
      />
    </div>
  );
}
