import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileDown, Sparkles, Check } from "lucide-react";
import { getCatalog } from "@/lib/catalog";
import { TwoTierModel } from "@/components/sections/TwoTierModel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Capabilities, MOQs & Mill Fabrics",
  description:
    "Compare Cut-and-Sew vs. Ready-to-Customize silhouettes, MOQs from 50 units, certified organic cotton, French terry, flax linen, and lead times.",
};

export default async function CapabilitiesPage() {
  const { garments, fabrics } = await getCatalog();
  return (
    <div>
      <section className="bg-navy-grid border-b border-white/10 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
            <span className="h-px w-6 bg-gold" />
            Manufacturing Capabilities
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold text-white sm:text-5xl">
            Specs, MOQs, and mill-direct fabrics built for emerging labels.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            Every garment block is pattern-graded for UK, Canadian, and South
            African sizing standards, with full embellishment, custom dyeing,
            and private labeling in-house.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/rfq"
              className="inline-flex items-center gap-1.5 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-light"
            >
              Request Custom Costing
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="/docs/measurement-guide.pdf"
              download
              className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:border-gold"
            >
              <FileDown className="h-4 w-4 text-gold-light" />
              Download Measurement Guide PDF
            </a>
          </div>
        </div>
      </section>

      <TwoTierModel />

      <section className="border-b border-atelier-border bg-atelier-bg py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl text-atelier-ink">
            Ready-to-Customize Base Silhouettes
          </h2>
          <p className="mt-2 text-sm text-atelier-secondary">
            Preview any base silhouette in our AI Studio or request a physical
            sample immediately.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {garments.map((garment) => (
              <article
                key={garment.id}
                className="flex flex-col justify-between rounded-xl border border-atelier-border bg-atelier-surface p-5 sm:flex-row sm:gap-5"
              >
                {garment.imagePath ? (
                  <img
                    src={garment.imagePath}
                    alt={garment.name}
                    className="h-52 w-full rounded-lg border border-atelier-border bg-atelier-bg object-cover sm:h-auto sm:w-40"
                  />
                ) : (
                  <div className="flex h-52 w-full shrink-0 items-center justify-center rounded-lg border border-dashed border-atelier-border bg-atelier-bg px-3 text-center text-xs text-atelier-secondary sm:h-auto sm:w-40">
                    Photo Pending
                  </div>
                )}
                <div className="mt-4 flex flex-1 flex-col justify-between sm:mt-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-semibold text-atelier-ink">
                        {garment.name}
                      </h3>
                      <span className="rounded bg-atelier-muted px-2 py-0.5 font-mono text-xs font-semibold text-atelier-copper">
                        MOQ {garment.moqUnits}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-atelier-secondary">
                      {garment.silhouetteType} &bull; {garment.gsmRange}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-atelier-secondary">
                      {garment.fitNotes}
                    </p>
                    <ul className="mt-3 space-y-1">
                      {garment.customizableOptions.map((opt) => (
                        <li
                          key={opt}
                          className="flex items-center gap-1.5 text-xs text-atelier-ink"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0 text-atelier-accent" />
                          {opt}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-atelier-border pt-3">
                    <Link
                      href={`/studio?garment=${encodeURIComponent(garment.slug)}`}
                      className="inline-flex items-center gap-1 rounded-md border border-atelier-border px-3 py-1.5 text-xs font-medium text-atelier-ink hover:bg-atelier-muted"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-atelier-copper" />
                      AI Try-On
                    </Link>
                    <Link
                      href={`/rfq?garment=${encodeURIComponent(garment.slug)}&fabric=${encodeURIComponent(garment.defaultFabricId)}&tier=base-silhouette`}
                      className="inline-flex items-center gap-1 rounded-md bg-atelier-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-atelier-accent-hover"
                    >
                      Order Sample (${garment.samplePriceUsd})
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-atelier-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl text-atelier-ink">
            Core Export Textiles &amp; GSM Range
          </h2>
          <p className="mt-2 text-sm text-atelier-secondary">
            All fabrics are bio-washed or sanforized to hold retail sizing after
            customer laundry.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {fabrics.map((fabric) => (
              <div
                key={fabric.id}
                className="flex flex-col justify-between rounded-xl border border-atelier-border bg-atelier-bg overflow-hidden"
              >
                <div>
                  {fabric.swatchImagePath ? (
                    <img
                      src={fabric.swatchImagePath}
                      alt={fabric.name}
                      className="h-36 w-full border-b border-atelier-border object-cover"
                    />
                  ) : (
                    <div className="flex h-36 w-full items-center justify-center border-b border-atelier-border bg-atelier-muted px-3 text-center text-xs text-atelier-secondary">
                      Real Apparel Photo Pending
                    </div>
                  )}
                  <div className="p-4">
                    <span className="font-mono text-[11px] font-semibold text-atelier-copper">
                      {fabric.gsm}
                    </span>
                    <h3 className="mt-1 text-base font-semibold text-atelier-ink">
                      {fabric.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-atelier-accent">
                      {fabric.composition}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-atelier-secondary">
                      {fabric.description}
                    </p>
                  </div>
                </div>
                <div className="border-t border-atelier-border bg-atelier-surface px-4 py-3 text-[11px] text-atelier-secondary">
                  <div>
                    <strong className="text-atelier-ink">Shrinkage:</strong>{" "}
                    {fabric.shrinkageRate}
                  </div>
                  <div className="mt-1">
                    <strong className="text-atelier-ink">Standard:</strong>{" "}
                    {fabric.certifications.join(", ")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
