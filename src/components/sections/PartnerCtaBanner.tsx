import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function PartnerCtaBanner() {
  return (
    <section className="bg-navy-grid border-b border-white/10 py-20 text-white">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
          <span className="h-px w-6 bg-gold" />
          Partner With Us
          <span className="h-px w-6 bg-gold" />
        </p>
        <h2 className="mt-4 font-serif text-3xl font-bold text-white sm:text-5xl">
          Let&apos;s Build Long-Term Manufacturing Together
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Test your concept in our FASHN AI Fit Studio, lock your fabric GSM,
          and receive an itemized 24-hour export quote with physical sample
          delivery in 7–12 days.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/rfq"
            className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3.5 text-sm font-semibold text-navy-950 shadow-lg transition hover:bg-gold-light"
          >
            Get a Free 24h Quote
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-gold hover:bg-white/10"
          >
            <Sparkles className="h-4 w-4 text-gold-light" />
            Open AI Fit Studio
          </Link>
        </div>
      </div>
    </section>
  );
}
