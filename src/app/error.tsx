"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <h2 className="font-serif text-3xl text-atelier-ink">
        Something went wrong loading this page.
      </h2>
      <p className="mt-2 text-sm text-atelier-secondary">
        Please try again or head straight to our RFQ desk.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-atelier-accent px-4 py-2 text-sm font-medium text-white"
        >
          Try Again
        </button>
        <Link
          href="/rfq"
          className="rounded-md border border-atelier-border bg-atelier-surface px-4 py-2 text-sm font-medium text-atelier-ink"
        >
          Go to RFQ
        </Link>
      </div>
    </section>
  );
}
