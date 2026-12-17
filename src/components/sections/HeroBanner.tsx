import Link from "next/link";
import { ArrowRight, ArrowDown, Sparkles } from "lucide-react";

const EDGE_PILLS = ["Quality", "On Time", "Low MOQ", "AI Studio"];

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-navy-900 text-white">
      {/* Subtle architectural textile backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-luminosity"
        style={{ backgroundImage: "url('/images/hero/workshop-banner.png')" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-900/95 to-navy-900/80"
      />
      <div aria-hidden="true" className="bg-navy-grid absolute inset-0 opacity-60" />

      {/* Right-edge vertical status pills */}
      <div
        aria-hidden="true"
        className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-2.5 xl:flex"
      >
        {EDGE_PILLS.map((pill) => (
          <span
            key={pill}
            className="rounded-full border border-white/15 bg-navy-950/75 px-3 py-1.5 text-center text-[11px] font-medium tracking-wider text-slate-300 backdrop-blur"
          >
            {pill}
          </span>
        ))}
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-20 sm:px-6 lg:px-8 lg:pb-20 lg:pt-28">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
            <span className="h-px w-8 bg-gold" />
            Knitted &amp; Woven Garment Manufacturing
          </p>

          <h1 className="mt-6 font-serif text-4xl font-bold tracking-tight text-white sm:text-6xl lg:leading-[1.08]">
            Quality Garments.
            <span className="mt-1 block">
              <span className="text-gold-light">Customised</span> On Time.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Low-MOQ cut &amp; sew export manufacturing from{" "}
            <strong className="font-semibold text-white">50 units/style</strong>
            . Preview our base silhouettes with FASHN AI, type custom colour or
            embroidery instructions, and order physical fit samples in 7–12
            days.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3.5 text-sm font-semibold text-navy-950 shadow-lg transition hover:bg-gold-light"
            >
              <Sparkles className="h-4 w-4" />
              Try AI Customizer Studio
            </Link>
            <Link
              href="/rfq"
              className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-gold hover:bg-white/10"
            >
              Get Quote in 24h
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid max-w-2xl grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
            <div>
              <p className="font-serif text-2xl font-bold text-gold-light">
                50+ pcs
              </p>
              <p className="mt-0.5 text-xs text-slate-300">Base Block MOQ</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-bold text-white">
                7–12 Days
              </p>
              <p className="mt-0.5 text-xs text-slate-300">Sample Dispatch</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-bold text-gold-light">
                AQL 2.5
              </p>
              <p className="mt-0.5 text-xs text-slate-300">Pre-Export Audit</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-bold text-white">
                UK / CA / ZA
              </p>
              <p className="mt-0.5 text-xs text-slate-300">Air &amp; Sea Freight</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex justify-center">
          <a
            href="#milestones"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400 transition hover:text-gold-light"
          >
            Scroll
            <ArrowDown className="h-3.5 w-3.5 text-gold" />
          </a>
        </div>
      </div>
    </section>
  );
}
