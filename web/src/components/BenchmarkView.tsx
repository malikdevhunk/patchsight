import React from "react";
import { CheckCircle2, XCircle, Cpu, DollarSign, Clock, TrendingUp } from "lucide-react";
import { EVAL_CASES } from "../data/scenarios";

export const BenchmarkView: React.FC = () => {
  const vlSolved = EVAL_CASES.filter((c) => c.nemotronVl).length;
  const textSolved = EVAL_CASES.filter((c) => c.textOnly).length;
  const total = EVAL_CASES.length;
  const vlPct = ((vlSolved / total) * 100).toFixed(1);
  const textPct = ((textSolved / total) * 100).toFixed(1);
  const avgLatency = (EVAL_CASES.reduce((s, c) => s + c.latencySec, 0) / total).toFixed(2);
  const avgCost = (EVAL_CASES.reduce((s, c) => s + c.costUsd, 0) / total).toFixed(6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E2DA] bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#525866]">
            Reproducible Harness · npm run eval
          </span>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111318]">
            12-Case Production Visual Incident Benchmark
          </h2>
          <p className="mt-1 text-sm text-[#525866]">
            Comparing <strong className="text-[#111318]">NVIDIA Nemotron 3.5 Super VL</strong> (121B multimodal on Nebius Token Factory) against a text-only LLM baseline across UI occlusions, Grafana telemetry cliffs, RTL overflows, and breaking APIs.
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#525866]">
            <span>Nemotron 3.5 Super VL</span>
            <Cpu className="h-4 w-4 text-[#65A30D]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-[#111318]">{vlPct}%</span>
            <span className="font-mono text-xs font-medium text-[#0F766E]">{vlSolved}/{total} solved</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EFECE4]">
            <div className="h-full rounded-full bg-[#65A30D]" style={{ width: `${vlPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#525866]">
            <span>Multimodal Accuracy Gain</span>
            <TrendingUp className="h-4 w-4 text-[#0F766E]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-[#0F766E]">+50.0pp</span>
            <span className="font-mono text-xs text-[#525866]">vs {textPct}% text-only</span>
          </div>
          <p className="mt-2 text-xs text-[#525866]">
            Visual-only bugs (z-index, RTL, contrast) have 0 JS stack traces.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#525866]">
            <span>Mean Nebius Latency</span>
            <Clock className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-[#111318]">{avgLatency}s</span>
            <span className="font-mono text-xs text-[#1D4ED8]">282.4 tok/s</span>
          </div>
          <p className="mt-2 text-xs text-[#525866]">
            Direct api.tokenfactory.nebius.com/v1 serverless endpoint.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#525866]">
            <span>Avg Cost / P0 Incident</span>
            <DollarSign className="h-4 w-4 text-[#111318]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-[#111318]">${avgCost}</span>
          </div>
          <p className="mt-2 text-xs text-[#525866]">
            $0.30/1M in · $0.06/1M cached · $0.90/1M out.
          </p>
        </div>
      </div>

      {/* Detailed Eval Matrix */}
      <div className="overflow-hidden rounded-xl border border-[#E4E2DA] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E4E2DA] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-[#525866]">
              <tr>
                <th className="px-4 py-3">Case</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Incident Description</th>
                <th className="px-4 py-3">Nemotron 3.5 Super VL</th>
                <th className="px-4 py-3">Text-Only Baseline</th>
                <th className="px-4 py-3 text-right">Latency</th>
                <th className="px-4 py-3 text-right">Nebius Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {EVAL_CASES.map((row) => (
                <tr key={row.id} className="hover:bg-[#FAF9F6]/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#111318]">{row.id}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-md border border-[#E4E2DA] bg-[#F7F6F2] px-2 py-0.5 text-xs font-medium text-[#374151]">
                      {row.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#111318]">
                    {row.title}
                    {row.visualOnly && (
                      <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] text-amber-800 border border-amber-200">
                        0-log visual
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {row.nemotronVl ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#0F766E]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> PASS
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-rose-600">
                        <XCircle className="h-3.5 w-3.5" /> MISS
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {row.textOnly ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-[#525866]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-neutral-400" /> PASS
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-rose-600">
                        <XCircle className="h-3.5 w-3.5" /> BLIND
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-[#525866]">{row.latencySec.toFixed(2)}s</td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-[#111318]">${row.costUsd.toFixed(6)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
