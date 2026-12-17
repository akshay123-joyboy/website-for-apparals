import Link from "next/link";
import { CheckCircle2, ArrowRight, Star } from "lucide-react";

const PROOF_CARDS = [
  {
    title: "Twin-Needle & Overlock Precision",
    metric: "12–14 SPI",
    image: "/images/factory-tour/seam-inspection.png",
    caption:
      "Clean interior overlock finishing, bar-tacked pocket stress points, and color-matched core-spun thread.",
  },
  {
    title: "24h Fabric Relaxation & Cutting",
    metric: "±3% Shrinkage Cap",
    image: "/images/factory-tour/cutting-floor.png",
    caption:
      "Knits are rested 24 hours on tension-free tables before laser-guided cutting to prevent post-wash torque.",
  },
  {
    title: "AQL 2.5 Measurement & Packing",
    metric: "100% Needle Scan",
    image: "/images/factory-tour/qc-table.png",
    caption:
      "Every batch passes point-of-measure verification, steam pressing, moisture-barrier polybags, and export carton tests.",
  },
];

const BUYER_REVIEWS = [
  {
    initials: "OL",
    market: "United Kingdom",
    role: "Streetwear Label Founder, London",
    quote:
      "Starting at 50 heavyweight hoodies per colorway let us test our first drop without tying up capital—and the AQL measurement report matched every sample.",
  },
  {
    initials: "TM",
    market: "Canada",
    role: "Menswear Buyer, Toronto",
    quote:
      "The pre-shrunk 280 GSM jersey held exact chest width after wash tests, and DHL landed our pilot batch in 6 days.",
  },
  {
    initials: "NK",
    market: "South Africa",
    role: "Resortwear Brand, Cape Town",
    quote:
      "Sending measurements from their PDF guide was effortless. Our linen camp-collar shirts arrived ready for retail hangers.",
  },
];

export function QualityProof() {
  return (
    <section className="border-b border-atelier-border bg-atelier-bg py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
              <span className="h-px w-6 bg-gold" />
              Workmanship &amp; Buyer Trust
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
              Retail-grade stitching inspected before it leaves the floor.
            </h2>
          </div>
          <Link
            href="/factory-tour"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-dark"
          >
            Explore workshop gallery
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PROOF_CARDS.map((card) => (
            <article
              key={card.title}
              className="overflow-hidden rounded-xl border border-atelier-border bg-white shadow-sm"
            >
              <img
                src={card.image}
                alt={card.title}
                className="h-48 w-full border-b border-atelier-border object-cover"
              />
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-base font-bold text-navy-900">
                    {card.title}
                  </h3>
                  <span className="rounded-full border border-gold/40 bg-navy-900 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-gold-light">
                    {card.metric}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-atelier-secondary">
                  {card.caption}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14">
          <h3 className="text-center font-serif text-2xl font-bold text-navy-900">
            Trusted by Independent Apparel Buyers
          </h3>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {BUYER_REVIEWS.map((review) => (
              <div
                key={review.initials}
                className="flex flex-col justify-between rounded-xl border border-atelier-border bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-1 text-gold">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-gold text-gold"
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-atelier-secondary">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-atelier-border pt-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 font-serif text-xs font-bold text-gold-light">
                    {review.initials}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-navy-900">
                      {review.role}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-atelier-secondary">
                      <CheckCircle2 className="h-3 w-3 text-gold-dark" />
                      {review.market}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
