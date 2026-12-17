import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { getCatalog } from "@/lib/catalog";

export async function ProductRangeGrid() {
  const { garments } = await getCatalog();
  return (
    <section className="border-b border-atelier-border bg-atelier-bg py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
              <span className="h-px w-6 bg-gold" />
              Product Ranges
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
              Knits, Fleece &amp; Tailored Wovens
            </h2>
            <p className="mt-2 max-w-xl text-sm text-atelier-secondary">
              Pick any proven export silhouette to customise fabric weight,
              Pantone dye, and branding—or preview directly in our AI Studio.
            </p>
          </div>
          <Link
            href="/capabilities"
            className="inline-flex items-center gap-1.5 rounded-md bg-gold px-4 py-2.5 text-xs font-semibold text-navy-950 shadow-sm transition hover:bg-gold-light sm:text-sm"
          >
            View Full Catalog ({garments.length})
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {garments.slice(0, 8).map((garment) => (
            <Link
              key={garment.id}
              href={`/studio?garment=${encodeURIComponent(garment.slug)}`}
              className="group relative overflow-hidden rounded-xl border border-atelier-border bg-navy-900 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-navy-950/60">
                {garment.imagePath ? (
                  <img
                    src={garment.imagePath}
                    alt={garment.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center px-4 text-center text-xs font-medium uppercase tracking-wider text-slate-400">
                    Photo Pending
                  </div>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950 via-navy-950/90 to-transparent p-5 pt-14 text-white">
                <span className="inline-block rounded-full border border-gold/40 bg-navy-900/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                  {garment.gsmRange} &bull; MOQ {garment.moqUnits}
                </span>
                <h3 className="mt-2 font-serif text-lg font-bold text-white">
                  {garment.name}
                </h3>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-light group-hover:underline">
                  <Sparkles className="h-3.5 w-3.5" />
                  Customise in Studio
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
