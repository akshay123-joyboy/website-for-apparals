import Link from "next/link";
import {
  Mail,
  MessageCircle,
  ShieldCheck,
  Globe,
  FileDown,
  MapPin,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/site";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-gold font-serif text-sm font-bold text-navy-950">
                DA
              </span>
              <div>
                <span className="block font-serif text-lg font-bold text-white">
                  {SITE_CONFIG.brandName}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                  Export Manufacturing
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Knitted and woven small-batch apparel manufacturer serving
              emerging and established labels across the UK, Canada, and South
              Africa.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-gold-light">
              <ShieldCheck className="h-4 w-4" />
              {SITE_CONFIG.standards.qcStandard}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
              Manufacturing
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/capabilities" className="hover:text-white">
                  Products &amp; Base Silhouettes
                </Link>
              </li>
              <li>
                <Link href="/process" className="hover:text-white">
                  4-Stage Production &amp; QC
                </Link>
              </li>
              <li>
                <Link href="/factory-tour" className="hover:text-white">
                  Factory Tour &amp; Stitch Proof
                </Link>
              </li>
              <li>
                <Link href="/studio" className="hover:text-white">
                  AI Virtual Fit Studio
                </Link>
              </li>
              <li>
                <Link href="/manage" className="hover:text-white">
                  Upload Products &amp; Fabrics
                </Link>
              </li>
              <li>
                <a
                  href="/docs/measurement-guide.pdf"
                  download
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-gold-light"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  Measurement Guide PDF
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
              Export Markets
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {SITE_CONFIG.exportMarkets.map((market) => (
                <li key={market.code} className="flex items-start gap-2">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <span className="font-medium text-white">
                      {market.name} ({market.code})
                    </span>
                    <span className="block text-xs text-slate-400">
                      {market.transitAir}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
              Export Office
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2 text-slate-400">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{SITE_CONFIG.factoryLocation}</span>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="inline-flex items-center gap-2 text-slate-300 hover:text-white"
                >
                  <Mail className="h-4 w-4 text-gold" />
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-slate-300 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 text-gold" />
                  WhatsApp: {SITE_CONFIG.contact.whatsappDisplay}
                </a>
              </li>
              <li className="pt-1">
                <Link
                  href="/rfq"
                  className="inline-block rounded-md bg-gold px-4 py-2 text-xs font-semibold text-navy-950 transition hover:bg-gold-light"
                >
                  Request 24h Quote
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}. All
            rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy &amp; Tech-Pack NDA Policy
            </Link>
            <span>Incoterms: {SITE_CONFIG.standards.incoterms.join(" / ")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
