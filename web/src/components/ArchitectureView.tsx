import React from "react";
import { Cpu, Globe, ShieldCheck, Layers, ArrowRight } from "lucide-react";

const SPONSORS = [
  {
    name: "Nebius Token Factory",
    badge: "Core Infrastructure · Direct API",
    accent: "border-[#111318] bg-[#111318] text-white",
    icon: Cpu,
    endpoint: "https://api.tokenfactory.nebius.com/v1/chat/completions",
    role: "Direct serverless inference (no third-party routers) running NVIDIA Nemotron 3.5 Super VL for visual forensics + DeepSeek-R1-0528 as independent patch safety critic at 282.4 tok/s ($0.0014 avg/incident)."
  },
  {
    name: "NVIDIA Nemotron 3.5 Super VL + OpenShell",
    badge: "$5,000 Cash Track",
    accent: "border-[#65A30D]/40 bg-[#ECFCCB] text-[#3F6212]",
    icon: ShieldCheck,
    endpoint: "nvidia/Nemotron-3.5-Super-VL (121B · 1M Context · Vision+Tool)",
    role: "Processes production screenshots, Grafana charts, and mobile RTL captures directly to emit spatial bounding boxes [x,y,w,h], chain-of-thought root cause, and unified diffs inside an OpenShell policy sandbox (filesystem/network/credential guardrails + 4-stage checkpoint recovery)."
  },
  {
    name: "Tavily Web Access Layer",
    badge: "$5,000 Credits Track",
    accent: "border-blue-200 bg-blue-50 text-blue-800",
    icon: Globe,
    endpoint: "POST /search (advanced) · POST /extract · POST /crawl",
    role: "Chains 3 distinct Tavily endpoints: Search discovers live vendor breaking changes & CVEs, Extract pulls clean markdown from official changelogs, and Crawl verifies exact replacement API signatures with clickable [1][2][3] citations."
  },
  {
    name: "Composio Multi-App Sessions",
    badge: "1yr Pro + $4,000 Credits Track",
    accent: "border-violet-200 bg-violet-50 text-violet-800",
    icon: Layers,
    endpoint: "GitHub · Linear · Slack · Gmail · Google Calendar",
    role: "Discovers and executes 5 connected toolkits via Composio v3 Sessions with mandatory Human-in-the-Loop Action Preview & Confirmation Cards before mutating external workspaces."
  }
];

export const ArchitectureView: React.FC = () => (
  <div className="space-y-6">
    <div>
      <span className="inline-flex rounded-full border border-[#E4E2DA] bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#525866]">
        4-Stage Autonomous Pipeline · Zero Third-Party Routers
      </span>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111318]">
        System Architecture &amp; Partner Integration Map
      </h2>
      <p className="mt-1 text-sm text-[#525866]">
        Every sponsor technology plays an irreplaceable architectural role in closing the loop from visual incident capture to verified multi-app resolution.
      </p>
    </div>

    {/* Flow Strip */}
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E4E2DA] bg-white p-5 md:grid-cols-4">
      {[
        { step: "01", title: "Visual Capture", desc: "Screenshot / Grafana / Mobile RTL -> Nemotron 3.5 Super VL on Nebius" },
        { step: "02", title: "Live Grounding", desc: "Tavily /search -> /extract -> /crawl verifies breaking API docs" },
        { step: "03", title: "Patch & Guardrails", desc: "Unified diff + Playwright test + DeepSeek-R1 critic + OpenShell" },
        { step: "04", title: "Action Dispatch", desc: "Composio confirmation gate -> GitHub, Linear, Slack, Gmail, Cal" }
      ].map((item, idx) => (
        <div key={item.step} className="relative flex flex-col justify-between rounded-lg border border-[#EFECE4] bg-[#FAF9F6] p-3.5">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#111318]">STAGE {item.step}</span>
              {idx < 3 && <ArrowRight className="hidden h-3.5 w-3.5 text-[#9CA3AF] md:block" />}
            </div>
            <div className="mt-1.5 text-sm font-semibold text-[#111318]">{item.title}</div>
            <p className="mt-1 text-xs leading-relaxed text-[#525866]">{item.desc}</p>
          </div>
        </div>
      ))}
    </div>

    {/* Sponsor Cards */}
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {SPONSORS.map((sp) => {
        const Icon = sp.icon;
        return (
          <div key={sp.name} className="rounded-xl border border-[#E4E2DA] bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E2DA] bg-[#FAF9F6]">
                  <Icon className="h-4 w-4 text-[#111318]" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#111318]">{sp.name}</h3>
                  <span className={`mt-0.5 inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${sp.accent}`}>
                    {sp.badge}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-3 rounded-lg bg-[#FAF9F6] px-3 py-1.5 font-mono text-[11px] text-[#374151] border border-[#EFECE4] break-all">
              {sp.endpoint}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#525866]">{sp.role}</p>
          </div>
        );
      })}
    </div>
  </div>
);
