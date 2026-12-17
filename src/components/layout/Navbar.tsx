"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Sparkles, ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/capabilities", label: "Products & Fabrics" },
  { href: "/process", label: "Process & QC" },
  { href: "/factory-tour", label: "Factory Tour" },
  { href: "/studio", label: "AI Fit Studio", badge: "AI" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 text-white"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-gold font-serif text-sm font-bold tracking-wider text-navy-950 shadow-sm">
            MA
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-base font-bold tracking-tight text-white sm:text-lg">
              {SITE_CONFIG.brandName}
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light sm:block">
              Apparel Export
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative inline-flex items-center gap-1.5 py-1 text-sm font-medium transition-colors ${
                  active
                    ? "text-gold-light"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                {item.href === "/studio" && (
                  <Sparkles className="h-3.5 w-3.5 text-gold-light" />
                )}
                {item.label}
                {item.badge && (
                  <span className="rounded-full border border-gold/40 bg-gold/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gold-light">
                    {item.badge}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-gold" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={SITE_CONFIG.contact.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-white/20 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-gold hover:text-white"
          >
            WhatsApp
          </a>
          <Link
            href="/rfq"
            className="inline-flex items-center gap-1.5 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-950 shadow-sm transition hover:bg-gold-light"
          >
            Get Quote
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md border border-white/20 p-2 text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-navy-950 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-navy-800 text-gold-light"
                      : "text-slate-200 hover:bg-navy-900"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-gold-light">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
              <Link
                href="/rfq"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-md bg-gold px-4 py-2.5 text-sm font-semibold text-navy-950"
              >
                Get Quote in 24h
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={SITE_CONFIG.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center rounded-md border border-white/20 px-4 py-2 text-sm font-medium text-slate-200"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
