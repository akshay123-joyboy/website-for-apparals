import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-atelier-copper">
        404 — Page Not Found
      </p>
      <h1 className="mt-3 font-serif text-4xl text-atelier-ink">
        This pattern block doesn&apos;t exist.
      </h1>
      <p className="mt-3 text-sm text-atelier-secondary">
        Jump back to our manufacturing capabilities, try on a base silhouette,
        or request a 24-hour export quote.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-md border border-atelier-border bg-atelier-surface px-4 py-2.5 text-sm font-medium text-atelier-ink hover:bg-atelier-muted"
        >
          Back Home
        </Link>
        <Link
          href="/rfq"
          className="inline-flex items-center gap-1.5 rounded-md bg-atelier-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-atelier-accent-hover"
        >
          Request a Quote
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
