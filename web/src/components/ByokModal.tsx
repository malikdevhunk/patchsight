import React, { useState } from "react";
import { X, KeyRound, ShieldCheck } from "lucide-react";

export interface ApiKeysState {
  nebiusApiKey: string;
  tavilyApiKey: string;
  composioApiKey: string;
}

interface Props {
  open: boolean;
  keys: ApiKeysState;
  onClose: () => void;
  onSave: (keys: ApiKeysState) => void;
}

export const ByokModal: React.FC<Props> = ({ open, keys, onClose, onSave }) => {
  const [draft, setDraft] = useState<ApiKeysState>(keys);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-[#E4E2DA] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111318] text-white">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#111318]">Live BYOK API Configuration</h3>
              <p className="text-xs text-[#525866]">
                Optional — leave blank for zero-setup Instant Replay, or add keys for live API execution.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#525866] hover:bg-[#F7F6F2] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#111318]">
              Nebius Token Factory API Key <span className="font-mono font-normal text-[#525866]">(api.tokenfactory.nebius.com/v1)</span>
            </label>
            <input
              type="password"
              value={draft.nebiusApiKey}
              onChange={(e) => setDraft({ ...draft, nebiusApiKey: e.target.value })}
              placeholder="eyJhbGci... (NVIDIA Nemotron 3.5 Super VL + DeepSeek-R1)"
              className="mt-1.5 w-full rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3 py-2 font-mono text-xs text-[#111318] focus:border-[#111318] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111318]">
              Tavily API Key <span className="font-mono font-normal text-[#525866]">(/search, /extract, /crawl)</span>
            </label>
            <input
              type="password"
              value={draft.tavilyApiKey}
              onChange={(e) => setDraft({ ...draft, tavilyApiKey: e.target.value })}
              placeholder="tvly-..."
              className="mt-1.5 w-full rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3 py-2 font-mono text-xs text-[#111318] focus:border-[#111318] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111318]">
              Composio API Key <span className="font-mono font-normal text-[#525866]">(GitHub, Linear, Slack, Gmail, Calendar)</span>
            </label>
            <input
              type="password"
              value={draft.composioApiKey}
              onChange={(e) => setDraft({ ...draft, composioApiKey: e.target.value })}
              placeholder="cmp_..."
              className="mt-1.5 w-full rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3 py-2 font-mono text-xs text-[#111318] focus:border-[#111318] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>Keys remain strictly in your browser memory and are never persisted or logged.</span>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              const cleared = { nebiusApiKey: "", tavilyApiKey: "", composioApiKey: "" };
              setDraft(cleared);
              onSave(cleared);
              onClose();
            }}
            className="rounded-lg border border-[#E4E2DA] px-3.5 py-2 text-xs font-medium text-[#525866] hover:bg-[#F7F6F2] cursor-pointer"
          >
            Reset to Instant Replay
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="rounded-lg bg-[#111318] px-4 py-2 text-xs font-semibold text-white hover:bg-[#262A34] cursor-pointer"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
