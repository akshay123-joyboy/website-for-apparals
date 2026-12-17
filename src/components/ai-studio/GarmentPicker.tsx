"use client";

import type { BaseGarment } from "@/types/apparel";
import { Check } from "lucide-react";

interface GarmentPickerProps {
  garments: BaseGarment[];
  selectedId: string;
  onSelect: (garment: BaseGarment) => void;
}

export function GarmentPicker({
  garments,
  selectedId,
  onSelect,
}: GarmentPickerProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h2 className="text-base font-semibold text-atelier-ink">
          1. Choose Base Silhouette
        </h2>
        <span className="font-mono text-xs text-atelier-secondary">
          {garments.length} export blocks
        </span>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {garments.map((garment) => {
          const isSelected = garment.id === selectedId;
          return (
            <button
              key={garment.id}
              type="button"
              onClick={() => onSelect(garment)}
              className={`group relative flex items-start gap-3.5 rounded-xl border p-3.5 text-left transition ${
                isSelected
                  ? "border-atelier-accent bg-atelier-surface ring-2 ring-atelier-accent/20"
                  : "border-atelier-border bg-atelier-surface hover:border-atelier-secondary"
              }`}
            >
              {garment.imagePath ? (
                <img
                  src={garment.imagePath}
                  alt={garment.name}
                  className="h-20 w-16 shrink-0 rounded-lg border border-atelier-border bg-atelier-bg object-cover"
                />
              ) : (
                <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-atelier-border bg-atelier-bg px-1 text-center text-[10px] text-atelier-secondary">
                  No Photo
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-atelier-ink">
                    {garment.name}
                  </p>
                  {isSelected && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-atelier-accent text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-atelier-secondary">
                  {garment.silhouetteType}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px] text-atelier-ink">
                  <span className="rounded bg-atelier-muted px-1.5 py-0.5">
                    {garment.gsmRange}
                  </span>
                  <span className="rounded bg-atelier-muted px-1.5 py-0.5">
                    MOQ {garment.moqUnits}
                  </span>
                  <span className="rounded bg-atelier-muted px-1.5 py-0.5">
                    Sample ${garment.samplePriceUsd}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
