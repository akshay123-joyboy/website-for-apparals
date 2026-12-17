import Link from "next/link";
import { Layers, Scissors, ArrowRight, Check } from "lucide-react";

const TIERS = [
  {
    id: "base-silhouette",
    badge: "Fastest Launch",
    title: "Tier 1: Ready-to-Customize Silhouettes",
    moq: "50 units / style",
    leadTime: "7–10 day sample • 21–28 day bulk",
    icon: Layers,
    description:
      "Start from our proven export blocks (boxy heavyweight tees, loopback hoodies, resort linen shirts, pleated trousers) and customize fabrics, Pantone colors, prints, and woven labels.",
    bullets: [
      "Zero pattern drafting fees—pre-graded XS–XXL blocks",
      "Preview & prompt-customize drape in our FASHN AI Studio",
      "Mix up to 4 sizes per 50-piece minimum order",
      "Custom woven neck labels, care tags & polybags included",
    ],
    ctaLabel: "Customize in AI Studio",
    ctaHref: "/studio",
    secondaryHref: "/rfq?tier=base-silhouette",
  },
  {
    id: "cut-and-sew",
    badge: "Full Bespoke",
    title: "Tier 2: Custom Cut & Sew Manufacturing",
    moq: "100 units / style",
    leadTime: "10–14 day sample • 25–35 day bulk",
    icon: Scissors,
    description:
      "Built 100% from your tech pack, reference garment, or measurement spec sheet. Ideal for unique silhouettes, custom pocket architecture, specialty washes, and private-label collections.",
    bullets: [
      "Dedicated CAD patternmaker & physical fit-sample revisions",
      "Custom fabric milling, enzyme/acid wash & Pantone lab dips",
      "NDA-protected tech packs & private patterns owned by you",
      "Full BOM transparency & AQL 2.5 final audit report",
    ],
    ctaLabel: "Upload Tech Pack for Quote",
    ctaHref: "/rfq?tier=cut-and-sew",
    secondaryHref: "/capabilities",
  },
];

export function TwoTierModel() {
  return (
    <section className="border-b border-atelier-border bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
            <span className="h-px w-6 bg-gold" />
            Two Manufacturing Pathways
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            Start lean with tested blocks, or engineer from scratch.
          </h2>
          <p className="mt-3 text-base text-atelier-secondary">
            Built so emerging UK, Canadian, and South African labels can
            validate demand without over-ordering inventory.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {TIERS.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.id}
                className="flex flex-col justify-between rounded-xl border border-atelier-border bg-atelier-bg p-6 shadow-sm sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-navy-900 px-3 py-1 text-xs font-semibold text-gold-light">
                      <Icon className="h-3.5 w-3.5" />
                      {tier.badge}
                    </span>
                    <span className="font-mono text-xs font-semibold text-gold-dark">
                      MOQ: {tier.moq}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-2xl font-bold text-navy-900">
                    {tier.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-atelier-secondary">
                    {tier.leadTime}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-atelier-secondary">
                    {tier.description}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {tier.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-sm text-navy-900"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-atelier-border pt-5">
                  <Link
                    href={tier.ctaHref}
                    className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-950"
                  >
                    {tier.ctaLabel}
                    <ArrowRight className="h-4 w-4 text-gold-light" />
                  </Link>
                  <Link
                    href={tier.secondaryHref}
                    className="text-sm font-semibold text-navy-900 underline-offset-4 hover:text-gold-dark hover:underline"
                  >
                    View specifications
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
