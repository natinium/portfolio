import { Icon } from "./Icon";

type MockupType = "mobile" | "web" | "mobile-alt" | "terminal";

/**
 * Hand-drawn device specimens shown on the home list and project hero.
 * Monochrome hardware frames with restrained cobalt accents — ported 1:1
 * from the original design.
 */
export function ProjectMockup({ type }: { type: MockupType }) {
  const specimenShadow = "shadow-[0_1px_2px_rgba(0,0,0,0.06),0_16px_36px_-10px_rgba(0,0,0,0.14)]";

  if (type === "mobile") {
    return (
      <div className="flex h-full w-full items-center justify-center px-2 py-3">
        <div
          className={`w-56 rounded-[28px] bg-[#141413] p-3 text-white ring-1 ring-white/10 ${specimenShadow}`}
        >
          <div className="mb-2.5 flex items-center justify-between px-1.5 font-mono text-[10px] tabular text-neutral-400">
            <span>9:41</span>
            <span className="h-2.5 w-11 rounded-full border border-white/5 bg-black" />
            <span className="flex items-center gap-1">
              <Icon name="wifi-high" />
              <Icon name="battery-full" />
            </span>
          </div>

          <div className="mb-2.5 rounded-[16px] border border-white/10 bg-[#1F1F1D] p-3.5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-neutral-400">
              <span>Pulse Ledger</span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Synced
              </span>
            </div>
            <div className="mt-1.5 text-xl font-semibold tabular tracking-tight">$2,840.50</div>
            <div className="mt-0.5 font-mono text-[10px] tabular text-neutral-400">
              Outbox queue: 0 pending
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between rounded-[12px] border border-white/[0.06] bg-[#1A1A18] px-2.5 py-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-white/[0.07] text-[11px] text-neutral-200">
                  <Icon name="arrow-up-right" weight="bold" />
                </span>
                <div>
                  <div className="text-[11px] font-medium text-neutral-100">Kaffa Roasters</div>
                  <div className="font-mono text-[9px] tabular text-neutral-500">
                    Offline tx · 4ms
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] tabular text-neutral-300">-$6.50</span>
            </div>
            <div className="flex items-center justify-between rounded-[12px] border border-white/[0.06] bg-[#1A1A18] px-2.5 py-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-[#2563EB]/20 text-[11px] text-[#60A5FA]">
                  <Icon name="check" weight="bold" />
                </span>
                <div>
                  <div className="text-[11px] font-medium text-neutral-100">Merchant Payout</div>
                  <div className="font-mono text-[9px] tabular text-neutral-500">Idempotent OK</div>
                </div>
              </div>
              <span className="font-mono text-[11px] tabular text-emerald-400">+$420</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "web") {
    const bars = [34, 58, 44, 86, 52, 68, 92, 42, 64, 48, 76, 39];
    return (
      <div className="flex h-full w-full items-center justify-center p-2">
        <div
          className={`w-full max-w-sm overflow-hidden rounded-[16px] border border-black/15 bg-[#141413] text-neutral-100 ${specimenShadow}`}
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#1A1A18] px-3.5 py-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-white/20" />
              <span className="h-2 w-2 rounded-full bg-white/20" />
              <span className="h-2 w-2 rounded-full bg-white/20" />
            </div>
            <span className="font-mono text-[10px] text-neutral-400">tracegrid.io/spans</span>
            <span className="font-mono text-[10px] tabular text-emerald-400">LIVE</span>
          </div>
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase text-neutral-500">
                  p95 Span Ingestion
                </div>
                <div className="text-sm font-semibold tabular text-white">
                  140ms avg · 40.2M/day
                </div>
              </div>
              <span className="font-mono text-[10px] text-neutral-400">ClickHouse</span>
            </div>

            <div className="flex h-20 items-end gap-1.5 rounded-[8px] border border-white/[0.06] bg-[#0E0E0D] px-2 pb-1.5 pt-2">
              {bars.map((h, idx) => (
                <div
                  className={`flex-1 rounded-t-[2px] ${h > 80 ? "bg-[#2563EB]" : "bg-neutral-600/80"}`}
                  key={idx}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>

            <div className="space-y-1.5 font-mono text-[10px] tabular">
              <div className="flex items-center gap-2">
                <span className="w-20 truncate text-neutral-400">auth.verify</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full w-1/4 rounded-full bg-neutral-300" />
                </div>
                <span className="text-neutral-500">12ms</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-20 truncate text-neutral-400">pg.ledger</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="ml-[20%] h-full w-2/3 rounded-full bg-[#2563EB]" />
                </div>
                <span className="text-neutral-500">28ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "mobile-alt") {
    return (
      <div className="flex h-full w-full items-center justify-center px-2 py-3">
        <div
          className={`w-56 rounded-[28px] bg-white p-3.5 text-[#111110] ring-1 ring-black/[0.08] ${specimenShadow}`}
        >
          <div className="mb-3 flex items-center justify-between px-0.5 font-mono text-[10px] tabular text-neutral-400">
            <span>THU · DEC 10</span>
            <span className="font-medium text-[#2563EB]">18d streak</span>
          </div>

          <div className="mb-3.5 flex items-center gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
              style={{
                background: "conic-gradient(#111110 0deg 295deg, #E5E5E0 295deg 360deg)",
              }}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-mono text-[11px] font-semibold tabular text-[#111110]">
                82%
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold">Daily Rhythm</div>
              <div className="text-[11px] tabular text-neutral-500">3 of 4 rituals done</div>
            </div>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between rounded-[12px] bg-[#F5F5F2] px-2.5 py-2 font-medium">
              <span>Deep Work · 90m</span>
              <Icon className="text-sm text-[#111110]" name="check-circle" weight="fill" />
            </div>
            <div className="flex items-center justify-between rounded-[12px] bg-[#F5F5F2] px-2.5 py-2 font-medium">
              <span>5km Morning Run</span>
              <Icon className="text-sm text-[#111110]" name="check-circle" weight="fill" />
            </div>
            <div className="flex items-center justify-between rounded-[12px] border border-black/[0.06] px-2.5 py-2 text-neutral-500">
              <span>Evening Reading</span>
              <span className="font-mono text-[10px] tabular">20m</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // terminal
  return (
    <div className="flex h-full w-full items-center justify-center p-2">
      <div
        className={`w-full max-w-sm overflow-hidden rounded-[16px] border border-black/15 bg-[#141413] font-mono text-[11px] text-neutral-200 ${specimenShadow}`}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#1A1A18] px-3.5 py-2">
          <span className="text-neutral-400">zsh — shipkit-cli</span>
          <span className="text-[10px] tabular text-neutral-400">v2.4.1</span>
        </div>
        <div className="space-y-1.5 p-4 leading-relaxed tabular">
          <div className="text-neutral-400">
            <span className="text-[#60A5FA]">$</span> shipkit deploy --ota --prod
          </div>
          <div className="text-neutral-300">▸ Analyzing monorepo graph (3 apps, 2 pkgs)</div>
          <div className="text-neutral-300">
            <span className="text-emerald-400">✓</span> API container built in 9.4s
          </div>
          <div className="text-neutral-300">
            <span className="text-emerald-400">✓</span> Expo OTA hash: sha256:8f9a..31c
          </div>
          <div className="text-neutral-300">
            <span className="text-emerald-400">✓</span> Rolled out to 100% in 18.2s
          </div>
          <div className="pt-1 text-[#60A5FA]">edge.shipkit.dev/releases/8f9a31c</div>
        </div>
      </div>
    </div>
  );
}
