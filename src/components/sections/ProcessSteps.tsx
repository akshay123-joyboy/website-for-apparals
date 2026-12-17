import Link from "next/link";
import { PROCESS_STAGES } from "@/data/processStages";
import { ShieldCheck, ArrowRight } from "lucide-react";

export function ProcessSteps() {
  return (
    <section className="border-b border-atelier-border bg-white py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
            <span className="h-px w-6 bg-gold" />
            How We Work
            <span className="h-px w-6 bg-gold" />
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            Four Gated Stages to Export
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-atelier-secondary">
            Every production batch passes four locked quality checkpoints
            before dispatch.
          </p>
        </div>

        <div className="relative mt-14">
          {/* Center vertical timeline line on desktop */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 top-0 hidden w-px -translate-x-1/2 bg-atelier-border md:block"
          />

          <div className="space-y-8 md:space-y-10">
            {PROCESS_STAGES.map((stage, index) => {
              const isLeft = index % 2 === 0;
              return (
                <div
                  key={stage.id}
                  className="relative grid items-center gap-6 md:grid-cols-2"
                >
                  {/* Center number badge */}
                  <div className="hidden md:flex md:absolute md:left-1/2 md:top-1/2 md:z-10 md:-translate-x-1/2 md:-translate-y-1/2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-gold bg-navy-900 font-serif text-sm font-bold text-gold-light shadow">
                      {stage.stageNumber}
                    </span>
                  </div>

                  <div
                    className={
                      isLeft ? "md:pr-10" : "md:col-start-2 md:pl-10"
                    }
                  >
                    <div className="rounded-xl border border-atelier-border bg-atelier-bg p-6 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-gold-dark">
                          Stage {stage.stageNumber}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-navy-900 border border-atelier-border">
                          {stage.duration}
                        </span>
                      </div>
                      <h3 className="mt-2 font-serif text-xl font-bold text-navy-900">
                        {stage.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-atelier-secondary">
                        {stage.summary}
                      </p>
                      <div className="mt-4 rounded-lg border border-atelier-border bg-white p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-navy-900">
                          <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" />
                          QC Gate
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-atelier-secondary">
                          {stage.qcGate}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/process"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 underline-offset-4 hover:text-gold-dark hover:underline"
          >
            View full QC &amp; timeline deliverables
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
