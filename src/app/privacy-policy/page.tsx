import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy & Tech-Pack Confidentiality",
  description:
    "How Dignity handles AI Virtual Fit Studio photos, buyer contact details, and proprietary apparel tech packs.",
};

export default function PrivacyPolicyPage() {
  return (
    <div>
      <section className="bg-navy-grid border-b border-white/10 py-14 text-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
            <span className="h-px w-6 bg-gold" />
            Trust &amp; Data Protection
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-4xl">
            Buyer Photo &amp; Tech-Pack Confidentiality Policy
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Last updated: December 2026 &bull; {SITE_CONFIG.brandName}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-6 text-sm leading-relaxed text-atelier-secondary">
        <section>
          <h2 className="text-lg font-semibold text-atelier-ink">
            1. AI Virtual Fit Studio Photos
          </h2>
          <p className="mt-2">
            Photos uploaded to the AI Fit Studio are transmitted securely over
            HTTPS solely to generate your requested garment preview.{" "}
            <strong className="text-atelier-ink">
              {SITE_CONFIG.brandName} does not save, index, or train models on
              buyer or model photographs
            </strong>{" "}
            on our application servers. Images are processed ephemerally via the
            Google Gemini AI API in accordance with their inference retention
            policy.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-atelier-ink">
            2. Proprietary Tech Packs, Patterns &amp; Artwork
          </h2>
          <p className="mt-2">
            Every PDF tech pack, CAD measurement sheet, print file, and custom
            pattern submitted via our RFQ desk is treated as strictly
            confidential intellectual property belonging exclusively to your
            brand. We never reuse private patterns or custom graphics for third
            parties, and mutual NDAs are available on request prior to
            sampling.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-atelier-ink">
            3. Rate-Limiting &amp; Anti-Abuse Logs
          </h2>
          <p className="mt-2">
            To prevent automated credit abuse on the AI Fit Studio, we process
            transient request IP counters with an automatic 24-hour expiration.
            RFQ submissions are retained solely to prepare your quote and
            coordinate export fulfillment.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-atelier-ink">
            4. Contact for Data Deletion
          </h2>
          <p className="mt-2">
            To request deletion of any previously submitted RFQ record or tech
            pack attachment, email{" "}
            <a
              href={`mailto:${SITE_CONFIG.contact.email}`}
              className="font-medium text-atelier-accent underline"
            >
              {SITE_CONFIG.contact.email}
            </a>
            .
          </p>
        </section>
      </div>
      </article>
    </div>
  );
}
