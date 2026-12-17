import { Globe, Plane, Ship, FileCheck2 } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";

const TRADE_BADGES = [
  {
    icon: Plane,
    title: "Air Courier (4–8 Days)",
    detail: "DHL Express & FedEx Priority for samples and 50–300 pc drops.",
  },
  {
    icon: Ship,
    title: "Sea & Air Cargo",
    detail: "FOB / CIF freight consolidation for larger seasonal restocks.",
  },
  {
    icon: FileCheck2,
    title: "Customs-Ready Paperwork",
    detail: "Commercial Invoice, Packing List, HS Codes & Certificate of Origin.",
  },
];

export function GlobalPresence() {
  return (
    <section className="border-b border-white/10 bg-navy-900 py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
              <span className="h-px w-6 bg-gold" />
              Global Export Presence
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-white sm:text-4xl">
              Direct From Tiruppur &amp; Bengaluru to Global Retail Doors
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Skip trading-company markups. Work directly with our sample room
              and cutting floor with transparent door-to-door logistics to the
              UK, Canada, and South Africa.
            </p>

            {/* Stylized export route SVG card */}
            <div className="mt-7 rounded-xl border border-white/10 bg-navy-950/80 p-5">
              <svg
                viewBox="0 0 460 170"
                className="h-40 w-full"
                role="img"
                aria-label="Export routes from India to UK, Canada, and South Africa"
              >
                <defs>
                  <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#D4B475" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#D4B475" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Subtle latitude/longitude grid */}
                <line x1="20" y1="45" x2="440" y2="45" stroke="rgba(255,255,255,0.06)" />
                <line x1="20" y1="90" x2="440" y2="90" stroke="rgba(255,255,255,0.06)" />
                <line x1="20" y1="135" x2="440" y2="135" stroke="rgba(255,255,255,0.06)" />

                {/* Trade arcs from Origin (310, 96) */}
                <path
                  d="M310,96 Q200,25 90,52"
                  fill="none"
                  stroke="#C5A059"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />
                <path
                  d="M310,96 Q255,40 195,48"
                  fill="none"
                  stroke="#D4B475"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />
                <path
                  d="M310,96 Q275,135 235,138"
                  fill="none"
                  stroke="#C5A059"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />

                {/* Hub & destination nodes */}
                <circle cx="310" cy="96" r="14" fill="url(#nodeGlow)" />
                <circle cx="310" cy="96" r="4.5" fill="#D4B475" />
                <text x="322" y="100" fill="#FFFFFF" fontSize="10" fontWeight="600">
                  FACTORY HUB (IN)
                </text>

                <circle cx="90" cy="52" r="4" fill="#FFFFFF" />
                <text x="58" y="40" fill="#CBD5E1" fontSize="10">
                  CANADA (CA)
                </text>

                <circle cx="195" cy="48" r="4" fill="#FFFFFF" />
                <text x="172" y="36" fill="#CBD5E1" fontSize="10">
                  UK (GB)
                </text>

                <circle cx="235" cy="138" r="4" fill="#FFFFFF" />
                <text x="195" y="156" fill="#CBD5E1" fontSize="10">
                  SOUTH AFRICA (ZA)
                </text>
              </svg>

              <div className="mt-3 grid grid-cols-3 gap-3 border-t border-white/10 pt-3 text-center">
                <div>
                  <p className="font-serif text-lg font-bold text-gold-light">
                    3 Core
                  </p>
                  <p className="text-[11px] text-slate-400">Export Corridors</p>
                </div>
                <div>
                  <p className="font-serif text-lg font-bold text-white">
                    4–8 Days
                  </p>
                  <p className="text-[11px] text-slate-400">Air Express</p>
                </div>
                <div>
                  <p className="font-serif text-lg font-bold text-gold-light">
                    DAP / FOB
                  </p>
                  <p className="text-[11px] text-slate-400">Flexible Terms</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            {SITE_CONFIG.exportMarkets.map((market) => (
              <div
                key={market.code}
                className="flex items-center justify-between gap-4 rounded-xl border border-white/10 border-l-4 border-l-gold bg-navy-950/70 p-5"
              >
                <div className="flex items-start gap-3">
                  <Globe className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <div>
                    <h3 className="font-serif text-lg font-bold text-white">
                      {market.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-300">
                      {market.transitAir}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-mono text-xs font-semibold text-gold-light">
                  {market.code}
                </span>
              </div>
            ))}

            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              {TRADE_BADGES.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.title}
                    className="rounded-lg border border-white/10 bg-white/5 p-3.5"
                  >
                    <Icon className="h-4 w-4 text-gold-light" />
                    <p className="mt-2 text-xs font-semibold text-white">
                      {badge.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {badge.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
