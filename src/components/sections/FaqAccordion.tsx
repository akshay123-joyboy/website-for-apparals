"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQS } from "@/data/faqs";

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0]?.id ?? null);

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
            <span className="h-px w-6 bg-gold" />
            Buyer Questions Answered
            <span className="h-px w-6 bg-gold" />
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            MOQs, Sampling, Shipping &amp; Payment Terms
          </h2>
        </div>

        <div className="mt-10 divide-y divide-atelier-border rounded-xl border border-atelier-border bg-atelier-bg shadow-sm">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="px-5 py-4 sm:px-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <div>
                    <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                      {faq.category}
                    </span>
                    <span className="mt-0.5 block font-serif text-base font-bold text-navy-900 sm:text-lg">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-atelier-secondary transition-transform ${
                      isOpen ? "rotate-180 text-gold-dark" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm leading-relaxed text-atelier-secondary">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
