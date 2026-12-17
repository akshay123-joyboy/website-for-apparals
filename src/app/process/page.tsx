import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { PROCESS_STAGES } from "@/data/processStages";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "4-Stage Production & QC Process",
  description:
    "Step-by-step apparel manufacturing roadmap from CAD pattern drafting and fit sampling to AQL 2.5 inspection and DHL/FedEx export.",
};

export default function ProcessPage() {
  return (
    <div>
      <section className="bg-navy-grid border-b border-white/10 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
            <span className="h-px w-6 bg-gold" />
            Production &amp; Quality Control
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold text-white sm:text-5xl">
            Every order follows four locked quality gates.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            You approve physical fit and Pre-Production Samples before bulk
            cutting begins—and receive photo-backed AQL 2.5 inspection proof
            before final balance payment.
          </p>
        </div>
      </section>

      <section className="border-b border-atelier-border bg-atelier-surface py-16">
        <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
          {PROCESS_STAGES.map((stage) => (
            <div
              key={stage.id}
              className="rounded-xl border border-atelier-border bg-atelier-bg p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-atelier-copper">
                  Stage {stage.stageNumber}
                </span>
                <span className="rounded-full border border-atelier-border bg-atelier-surface px-3 py-1 font-mono text-xs font-medium text-atelier-ink">
                  {stage.duration}
                </span>
              </div>

              <h2 className="mt-2 font-serif text-2xl text-atelier-ink">
                {stage.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-atelier-secondary">
                {stage.summary}
              </p>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-atelier-secondary">
                    Deliverables
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {stage.deliverables.map((d) => (
                      <li
                        key={d}
                        className="flex items-start gap-2 text-sm text-atelier-ink"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-atelier-accent" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-atelier-border bg-atelier-surface p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-atelier-accent">
                    <ShieldCheck className="h-4 w-4" />
                    Mandatory QC Sign-Off
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-atelier-secondary">
                    {stage.qcGate}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-atelier-bg py-14">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 rounded-xl border border-atelier-border bg-atelier-surface p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-serif text-2xl text-atelier-ink">
              Ready to book your sample slot?
            </h2>
            <p className="mt-1 text-sm text-atelier-secondary">
              {SITE_CONFIG.standards.samplePolicy}
            </p>
          </div>
          <Link
            href="/rfq"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-atelier-accent px-5 py-3 text-sm font-semibold text-white hover:bg-atelier-accent-hover"
          >
            Start an RFQ
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
