import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Factory Tour & Stitch Inspection",
  description:
    "Inside our cutting tables, Juki lockstitch lines, and AQL 2.5 quality control inspection stations.",
};

const GALLERY = [
  {
    title: "Relaxation & Automated Layer Cutting",
    area: "Cutting Floor",
    image: "/images/factory-tour/cutting-floor.png",
    details:
      "Knitted yardage rests flat for 24 hours prior to spreading and cutting so chest and body lengths remain consistent across every size run.",
  },
  {
    title: "Seam Density & Twin-Needle Coverstitch",
    area: "Sewing Line",
    image: "/images/factory-tour/seam-inspection.png",
    details:
      "12–14 stitches per inch on lockstitch hems, reinforced collar binding tape, and clean 4-thread overlock interiors.",
  },
  {
    title: "Point-of-Measure & AQL 2.5 Audit Desk",
    area: "Final Quality Control",
    image: "/images/factory-tour/qc-table.png",
    details:
      "Every batch is randomly sampled to AQL 2.5 tolerances, thread-trimmed, needle-scanned, steamed, and sealed in moisture-barrier export cartons.",
  },
];

const EQUIPMENT = [
  "Juki single-needle lockstitch & 4/5-thread overlock machines",
  "Flatlock & twin-needle coverstitch stations for heavyweight fleece",
  "Steam tunnel finishing & calibrated digital GSM scale",
  "Ferrous needle-detection scanner prior to export carton sealing",
];

export default function FactoryTourPage() {
  return (
    <div>
      <section className="bg-navy-grid border-b border-white/10 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
            <span className="h-px w-6 bg-gold" />
            Factory Floor Transparency
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold text-white sm:text-5xl">
            See where your garments are cut, sewn, and inspected.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            Direct family-operated production floor—no anonymous trading-company
            brokers. We share live WhatsApp floor videos throughout your sample
            and bulk run.
          </p>
        </div>
      </section>

      <section className="border-b border-atelier-border bg-atelier-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {GALLERY.map((item) => (
              <article
                key={item.title}
                className="overflow-hidden rounded-xl border border-atelier-border bg-atelier-bg"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-60 w-full border-b border-atelier-border object-cover"
                />
                <div className="p-5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-atelier-copper">
                    {item.area}
                  </span>
                  <h2 className="mt-1 text-lg font-semibold text-atelier-ink">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-atelier-secondary">
                    {item.details}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 rounded-xl border border-atelier-border bg-atelier-bg p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-atelier-ink">
              Workshop Machinery &amp; QC Controls
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {EQUIPMENT.map((eq) => (
                <div
                  key={eq}
                  className="flex items-start gap-2.5 rounded-lg border border-atelier-border bg-atelier-surface p-3.5 text-sm text-atelier-ink"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-atelier-accent" />
                  <span>{eq}</span>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Link
                href="/rfq"
                className="inline-flex items-center gap-1.5 rounded-md bg-atelier-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-atelier-accent-hover"
              >
                Book a Production Inquiry
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
