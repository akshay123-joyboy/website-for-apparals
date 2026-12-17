import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldCheck, Clock, FileDown, MessageCircle } from "lucide-react";
import { RfqForm } from "@/components/forms/RfqForm";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Request for Quote (24h Turnaround)",
  description:
    "Submit your garment measurements, fabric GSM preferences, or tech pack for a 24-hour export manufacturing quote.",
};

export default function RfqPage() {
  return (
    <div>
      <section className="bg-navy-grid border-b border-white/10 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
            <span className="h-px w-6 bg-gold" />
            24-Hour Export Costing Desk
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Let&apos;s Talk Business — Request a Quote
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Share your tech pack, AI Studio customisations, or measurement guide
            for landed UK, Canada, or South Africa pricing within 24 hours.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-serif text-2xl font-bold text-navy-900">
              Export Desk Highlights
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-atelier-secondary">
              Every inquiry receives a dedicated reference number, fabric GSM
              availability check, and DHL/FedEx sample timeline.
            </p>

          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-atelier-border bg-atelier-surface p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-atelier-ink">
                <Clock className="h-4 w-4 text-atelier-accent" />
                24-Hour Costing SLA
              </div>
              <p className="mt-1 text-xs leading-relaxed text-atelier-secondary">
                Includes unit FOB/DAP estimate, fabric GSM availability, and
                exact sample dispatch window.
              </p>
            </div>

            <div className="rounded-xl border border-atelier-border bg-atelier-surface p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-atelier-ink">
                <ShieldCheck className="h-4 w-4 text-atelier-accent" />
                Confidentiality &amp; NDA
              </div>
              <p className="mt-1 text-xs leading-relaxed text-atelier-secondary">
                All uploaded tech packs, CAD patterns, and brand artwork remain
                strictly private and are never shown in public galleries.
              </p>
            </div>

            <div className="rounded-xl border border-atelier-border bg-atelier-surface p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-atelier-ink">
                <FileDown className="h-4 w-4 text-atelier-copper" />
                No Tech Pack Yet?
              </div>
              <p className="mt-1 text-xs leading-relaxed text-atelier-secondary">
                Download our sizing chart, fill in your target chest/length
                measurements, and attach it on the right.
              </p>
              <a
                href="/docs/measurement-guide.pdf"
                download
                className="mt-2.5 inline-block text-xs font-semibold text-atelier-accent underline"
              >
                Download Measurement Guide PDF
              </a>
            </div>

            <a
              href={SITE_CONFIG.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-atelier-border bg-atelier-muted px-4 py-3 text-xs font-semibold text-atelier-ink hover:bg-atelier-border/50"
            >
              <MessageCircle className="h-4 w-4 text-atelier-accent" />
              Prefer WhatsApp? Chat with Export Desk
            </a>
          </div>
        </div>

        <div className="lg:col-span-8">
          <Suspense
            fallback={
              <div className="rounded-xl border border-atelier-border bg-atelier-surface p-8 text-sm text-atelier-secondary">
                Loading quote form…
              </div>
            }
          >
            <RfqForm />
          </Suspense>
        </div>
      </div>
      </div>
    </div>
  );
}
