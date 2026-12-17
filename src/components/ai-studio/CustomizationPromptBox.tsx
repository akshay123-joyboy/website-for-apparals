"use client";

import { Wand2, Loader2 } from "lucide-react";

const QUICK_CUSTOMISATIONS = [
  "Change garment color to deep forest green",
  "Add subtle white chest embroidery",
  "Washed charcoal vintage finish",
  "Shorten sleeves for a boxy cropped fit",
  "Tuck garment neatly into trousers",
];

interface CustomizationPromptBoxProps {
  title: string;
  helperText: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  disabled?: boolean;
  isSubmitting?: boolean;
  submitLabel?: string;
  onSubmit?: () => void;
}

export function CustomizationPromptBox({
  title,
  helperText,
  value,
  onChange,
  placeholder = "e.g., Change color to sage green, add small white chest embroidery, slightly cropped hem...",
  disabled = false,
  isSubmitting = false,
  submitLabel,
  onSubmit,
}: CustomizationPromptBoxProps) {
  const maxLength = 400;

  return (
    <div className="rounded-xl border border-atelier-border bg-atelier-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-atelier-ink">
          <Wand2 className="h-4 w-4 text-atelier-copper" />
          {title}
        </h3>
        <span className="font-mono text-[11px] text-atelier-secondary">
          {value.length}/{maxLength}
        </span>
      </div>

      <p className="mt-1 text-xs leading-relaxed text-atelier-secondary">
        {helperText}
      </p>

      <textarea
        rows={3}
        maxLength={maxLength}
        disabled={disabled || isSubmitting}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-2.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink placeholder:text-atelier-secondary/70 focus:border-atelier-accent focus:outline-none disabled:opacity-60"
      />

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {QUICK_CUSTOMISATIONS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={disabled || isSubmitting}
            onClick={() => {
              const next = value.trim()
                ? `${value.trim().replace(/[.;]+$/, "")}; ${chip.toLowerCase()}`
                : chip;
              onChange(next.slice(0, maxLength));
            }}
            className="rounded-full border border-atelier-border bg-atelier-bg px-2.5 py-1 text-[11px] font-medium text-atelier-secondary transition hover:border-atelier-accent hover:text-atelier-ink disabled:opacity-50"
          >
            + {chip}
          </button>
        ))}
      </div>

      {onSubmit && submitLabel && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            disabled={disabled || isSubmitting || value.trim().length < 3}
            onClick={onSubmit}
            className="inline-flex items-center gap-1.5 rounded-md bg-atelier-copper px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Applying AI Customisation…
              </>
            ) : (
              <>
                <Wand2 className="h-3.5 w-3.5" />
                {submitLabel}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
