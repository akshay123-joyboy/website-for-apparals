const MILESTONES = [
  {
    value: "50+",
    label: "Minimum Order Qty",
    detail: "Mix up to 4 sizes per base silhouette style",
  },
  {
    value: "7–12",
    label: "Days Sample Lead Time",
    detail: "Physical proto shipped via DHL / FedEx Express",
  },
  {
    value: "AQL 2.5",
    label: "Export QC Standard",
    detail: "100% measurement spot-check & needle detection",
  },
  {
    value: "100%",
    label: "Sample Fee Credited",
    detail: "Deducted in full on your first 100+ unit bulk run",
  },
];

export function MilestonesStrip() {
  return (
    <section
      id="milestones"
      className="border-b border-atelier-border bg-atelier-bg py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
            <span className="h-px w-6 bg-gold" />
            Our Milestones
            <span className="h-px w-6 bg-gold" />
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            Numbers That Speak
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MILESTONES.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-atelier-border bg-white p-6 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="font-serif text-4xl font-bold text-navy-900">
                {item.value}
              </p>
              <div className="mx-auto my-3 h-0.5 w-10 bg-gold" />
              <p className="text-sm font-semibold text-navy-900">
                {item.label}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-atelier-secondary">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
