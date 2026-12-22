import React from "react";
import { AlertTriangle, Lock, Eye, ShieldAlert } from "lucide-react";
import type { BoundingBox, IncidentScenario } from "../data/scenarios";

interface Props {
  scenario: IncidentScenario;
  customImageUrl: string | null;
  isScanning: boolean;
  showBoxes: boolean;
  selectedBoxId: string | null;
  onSelectBox: (id: string) => void;
}

export const IncidentCanvas: React.FC<Props> = ({
  scenario,
  customImageUrl,
  isScanning,
  showBoxes,
  selectedBoxId,
  onSelectBox
}) => {
  return (
    <div className="relative overflow-hidden rounded-xl border border-[#E4E2DA] bg-[#14171F] shadow-sm">
      {/* Window Chrome */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#1B1F2A] px-3.5 py-2 text-[11px] text-neutral-400">
        <div className="flex items-center gap-2">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </span>
          <span className="ml-2 font-mono text-neutral-300">
            {customImageUrl
              ? "uploaded-production-artifact.png"
              : scenario.visualType === "checkout-ui"
              ? "https://storefront.acme.io/checkout/ord_9921"
              : scenario.visualType === "grafana-cliff"
              ? "grafana.internal/d/orders-p99 · eu-north-1"
              : "iPhone 15 · ar-AE (dir=rtl) · 390×844"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#A3E635]">
          <Eye className="h-3 w-3" />
          <span>Nemotron 3.5 Super VL Input</span>
        </div>
      </div>

      {/* Visual Artifact Viewport */}
      <div className="relative aspect-[16/10] w-full select-none overflow-hidden bg-[#F4F5F7]">
        {customImageUrl ? (
          <img
            src={customImageUrl}
            alt="Uploaded incident screenshot"
            className="h-full w-full object-contain bg-[#0E1117]"
          />
        ) : scenario.visualType === "checkout-ui" ? (
          <CheckoutArtifact />
        ) : scenario.visualType === "grafana-cliff" ? (
          <GrafanaArtifact />
        ) : (
          <MobileRtlArtifact />
        )}

        {/* Active Scanning Beam */}
        {isScanning && (
          <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden bg-[#111318]/20">
            <div className="animate-scanline h-20 w-full bg-gradient-to-b from-transparent via-[#76B900]/45 to-transparent border-b-2 border-[#76B900]" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-md bg-[#111318]/90 px-2.5 py-1 font-mono text-[11px] text-[#A3E635] backdrop-blur">
              <span className="h-2 w-2 animate-ping rounded-full bg-[#76B900]" />
              Scanning visual layout with nvidia/Nemotron-3.5-Super-VL...
            </div>
          </div>
        )}

        {/* Nemotron VL Forensic Bounding Boxes */}
        {showBoxes &&
          scenario.boundingBoxes.map((box: BoundingBox, boxIndex: number) => {
            const isSelected = selectedBoxId === box.id;
            const borderColor =
              box.severity === "critical"
                ? "border-rose-500 bg-rose-500/12"
                : box.severity === "warning"
                ? "border-amber-500 bg-amber-500/12"
                : "border-sky-500 bg-sky-500/12";
            const badgeColor =
              box.severity === "critical"
                ? "bg-rose-600 text-white"
                : box.severity === "warning"
                ? "bg-amber-500 text-neutral-950"
                : "bg-sky-600 text-white";

            return (
              <button
                key={box.id}
                type="button"
                onClick={() => onSelectBox(box.id)}
                style={{
                  left: `${box.x}%`,
                  top: `${box.y}%`,
                  width: `${box.w}%`,
                  height: `${box.h}%`
                }}
                className={`group absolute z-30 rounded-md border-2 transition-all duration-200 cursor-pointer ${borderColor} ${
                  isSelected ? "ring-4 ring-white/80 shadow-lg scale-[1.01]" : "hover:ring-2 hover:ring-white/60"
                }`}
              >
                <span
                  className={`absolute whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-tight shadow-sm ${badgeColor} ${box.id === "bbox-2" ? "top-0 right-[calc(100%+6px)]" : box.id === "bbox-g3" ? "top-6 right-[calc(100%+6px)]" : boxIndex === 1 ? "-bottom-5 left-0" : "-top-5 left-0"}`}
                >
                  {box.label}
                </span>
              </button>
            );
          })}
      </div>
    </div>
  );
};

const CheckoutArtifact: React.FC = () => (
  <div className="relative flex h-full w-full flex-col bg-[#FAFAFA] p-5 text-neutral-900">
    <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5">
      <div className="flex items-center gap-2 font-semibold text-sm">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-neutral-900 text-[11px] text-white">A</span>
        <span>Acme Storefront</span>
      </div>
      <span className="flex items-center gap-1 text-[11px] text-neutral-500">
        <Lock className="h-3 w-3" /> Encrypted Checkout
      </span>
    </div>

    <div className="mt-3 grid flex-1 grid-cols-12 gap-4">
      <div className="col-span-6 flex flex-col gap-2.5">
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-800">
          <div className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>Stripe 400: Missing confirmation_token</span>
          </div>
          <p className="mt-0.5 text-[10px] text-rose-700/90">
            automatic_payment_methods requires confirmation_token
          </p>
        </div>
        <div className="rounded-lg border border-neutral-200 bg-white p-3">
          <div className="text-[11px] font-medium text-neutral-500">Card Details</div>
          <div className="mt-1.5 h-7 rounded border border-neutral-200 bg-neutral-50 px-2.5 flex items-center font-mono text-[11px] text-neutral-700">
            4242 •••• •••• 4242 &nbsp; 12/28 &nbsp; 841
          </div>
          <div className="mt-2 h-7 rounded border border-neutral-200 bg-neutral-50 px-2.5 flex items-center text-[11px] text-neutral-500">
            Billing ZIP: 94107
          </div>
        </div>
      </div>

      <div className="col-span-6 flex flex-col justify-between rounded-lg border border-neutral-200 bg-white p-3.5">
        <div>
          <div className="text-xs font-semibold text-neutral-800">Order Summary</div>
          <div className="mt-2 space-y-1.5 text-[11px] text-neutral-600">
            <div className="flex justify-between"><span>Pro Workstation Dock</span><span>$229.00</span></div>
            <div className="flex justify-between"><span>Express Shipping</span><span>$20.00</span></div>
            <div className="flex justify-between border-t border-neutral-100 pt-1.5 font-semibold text-neutral-900">
              <span>Total</span><span>$249.00</span>
            </div>
          </div>
        </div>
        <div className="mt-4 rounded-lg bg-neutral-900 py-2.5 text-center text-xs font-semibold text-white">
          Pay $249.00
        </div>
      </div>
    </div>

    {/* Buggy z-9999 ConsentDrawer covering Pay CTA */}
    <div className="absolute bottom-3 right-3 z-10 w-[44%] rounded-xl border border-neutral-300 bg-white/98 p-3 shadow-xl">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-900">
        <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
        <span>Cookie Preferences (z-index: 9999)</span>
      </div>
      <p className="mt-1 text-[10px] leading-snug text-neutral-600">
        We use analytics cookies to personalize checkout flows. Accept to dismiss.
      </p>
      <div className="mt-2 flex gap-1.5">
        <span className="rounded bg-neutral-200 px-2 py-1 text-[10px] font-medium text-neutral-800">Manage</span>
        <span className="rounded bg-neutral-800 px-2 py-1 text-[10px] font-medium text-white">Accept All</span>
      </div>
    </div>
  </div>
);

const GrafanaArtifact: React.FC = () => (
  <div className="flex h-full w-full flex-col gap-2.5 bg-[#0F131A] p-4 font-mono text-neutral-200">
    <div className="flex items-center justify-between text-[11px]">
      <span className="font-semibold text-neutral-100">orders-ledger-api · P99 Latency &amp; PgBouncer Pool</span>
      <span className="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] text-rose-400">FIRING: P99 &gt; 2000ms</span>
    </div>

    {/* Panel 1: P99 Latency Cliff */}
    <div className="relative flex-1 rounded-lg border border-white/10 bg-[#151A23] p-2.5">
      <div className="flex justify-between text-[10px] text-neutral-400">
        <span>HTTP P99 Latency (ms)</span>
        <span className="text-rose-400 font-semibold">4,820 ms</span>
      </div>
      <svg viewBox="0 0 400 90" className="mt-1 h-[78%] w-full">
        <line x1="0" y1="75" x2="400" y2="75" stroke="#263042" strokeWidth="1" />
        <line x1="0" y1="45" x2="400" y2="45" stroke="#263042" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="204" y1="0" x2="204" y2="90" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="208" y="11" fill="#38BDF8" fontSize="8">v4.18.2 deploy</text>
        <polyline
          fill="none"
          stroke="#F43F5E"
          strokeWidth="2.5"
          points="0,72 40,71 80,73 120,70 160,72 200,71 212,16 250,14 290,17 330,15 370,16 400,14"
        />
      </svg>
    </div>

    {/* Panel 2: PgBouncer Pool Saturation */}
    <div className="relative flex-1 rounded-lg border border-white/10 bg-[#151A23] p-2.5">
      <div className="flex justify-between text-[10px] text-neutral-400">
        <span>PgBouncer active_clients (max: 100)</span>
        <span className="text-amber-400 font-semibold">100 / 100 SATURATED</span>
      </div>
      <svg viewBox="0 0 400 85" className="mt-1 h-[78%] w-full">
        <line x1="0" y1="18" x2="400" y2="18" stroke="#EF4444" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="204" y1="0" x2="204" y2="85" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" />
        <polygon
          fill="rgba(245, 158, 11, 0.18)"
          points="0,80 0,68 120,66 200,67 212,18 400,18 400,80"
        />
        <polyline
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.5"
          points="0,68 80,67 160,66 200,67 212,18 280,18 350,18 400,18"
        />
      </svg>
    </div>
  </div>
);

const MobileRtlArtifact: React.FC = () => (
  <div className="flex h-full w-full items-center justify-center bg-[#EAECEF] p-4">
    <div className="relative h-full w-[210px] overflow-hidden rounded-[26px] border-[5px] border-neutral-900 bg-white shadow-xl" dir="rtl">
      <div className="mx-auto mt-1.5 h-3.5 w-16 rounded-full bg-neutral-900" />
      <div className="px-3.5 pt-3">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-2 text-[11px] font-semibold text-neutral-900">
          <span>سلة التسوق (2)</span>
          <span className="font-mono text-[9px] text-neutral-400">ar-AE · RTL</span>
        </div>
        <div className="mt-2.5 space-y-2 text-[10px]">
          <div className="flex justify-between rounded bg-neutral-50 p-2">
            <span>سماعات برو</span>
            <span className="font-mono">AED 890</span>
          </div>
          <div className="flex justify-between rounded bg-neutral-50 p-2">
            <span>شاحن سريع</span>
            <span className="font-mono">AED 350</span>
          </div>
        </div>
        {/* Deliberate physical margin-left RTL overflow bug */}
        <div className="mt-4 flex items-center border-t border-neutral-200 pt-2.5 text-[11px] font-bold text-neutral-900">
          <span className="whitespace-nowrap">الإجمالي</span>
          <span className="whitespace-nowrap font-mono text-rose-600" style={{ marginLeft: "110px", marginRight: "32px" }}>
            AED 1,240.00
          </span>
        </div>
        <div className="mt-3 rounded-lg bg-neutral-900 py-2 text-center text-[10px] font-semibold text-white">
          إتمام الشراء
        </div>
      </div>
    </div>
  </div>
);
