"use client";

import Link from "next/link";
import { Loader2, ArrowRight, Sparkles, RefreshCw, AlertCircle } from "lucide-react";
import { CustomizationPromptBox } from "@/components/ai-studio/CustomizationPromptBox";
import type { BaseGarment, TryOnJobStatus } from "@/types/apparel";

interface TryOnPreviewProps {
  garment: BaseGarment;
  buyerPreviewUrl: string | null;
  status: TryOnJobStatus | "idle";
  outputUrl: string | null;
  jobId: string | null;
  remainingRuns: number | null;
  errorMessage: string | null;
  editPrompt: string;
  appliedPrompts: string[];
  onEditPromptChange: (value: string) => void;
  onApplyEdit: () => void;
  onReset: () => void;
}

const STATUS_LABELS: Record<TryOnJobStatus | "idle", string> = {
  idle: "Ready to generate preview",
  starting: "Uploading encrypted images to AI engine…",
  in_queue: "Queued in FASHN inference pipeline…",
  processing: "Draping garment silhouette onto model…",
  completed: "Virtual fit preview complete",
  failed: "Preview could not be generated",
};

export function TryOnPreview({
  garment,
  buyerPreviewUrl,
  status,
  outputUrl,
  jobId,
  remainingRuns,
  errorMessage,
  editPrompt,
  appliedPrompts,
  onEditPromptChange,
  onApplyEdit,
  onReset,
}: TryOnPreviewProps) {
  const isLoading =
    status === "starting" || status === "in_queue" || status === "processing";

  const customNotesParam =
    appliedPrompts.length > 0
      ? `&customNotes=${encodeURIComponent(appliedPrompts.join(" | "))}`
      : "";
  const rfqHref = `/rfq?garment=${encodeURIComponent(garment.slug)}&fabric=${encodeURIComponent(garment.defaultFabricId)}&tier=base-silhouette${jobId ? `&tryonId=${encodeURIComponent(jobId)}` : ""}${customNotesParam}`;

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-atelier-border bg-atelier-surface p-5 sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-atelier-border pb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-atelier-copper">
              Virtual Fit Output
            </p>
            <h2 className="text-base font-semibold text-atelier-ink">
              {garment.name}
            </h2>
          </div>
          {remainingRuns !== null && (
            <span className="rounded-full bg-atelier-muted px-2.5 py-1 font-mono text-[11px] font-medium text-atelier-ink">
              {remainingRuns} preview credits left
            </span>
          )}
        </div>

        <div className="mt-4">
          {errorMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Studio Notice</p>
                <p className="mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-atelier-border bg-atelier-bg p-6 text-center">
              <Loader2 className="h-9 w-9 animate-spin text-atelier-accent" />
              <p className="mt-4 text-sm font-semibold text-atelier-ink">
                {STATUS_LABELS[status]}
              </p>
              <p className="mt-1 text-xs text-atelier-secondary">
                Usually completes in 10–20 seconds. Do not close this tab.
              </p>
            </div>
          )}

          {!isLoading && outputUrl && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {buyerPreviewUrl && (
                  <div className="overflow-hidden rounded-xl border border-atelier-border bg-atelier-bg">
                    <div className="border-b border-atelier-border px-3 py-1.5 text-[11px] font-medium text-atelier-secondary">
                      Original Photo
                    </div>
                    <img
                      src={buyerPreviewUrl}
                      alt="Original uploaded photo"
                      className="h-80 w-full object-cover"
                    />
                  </div>
                )}
                <div className="overflow-hidden rounded-xl border border-atelier-accent/40 bg-atelier-bg">
                  <div className="flex items-center justify-between border-b border-atelier-border bg-atelier-muted px-3 py-1.5 text-[11px] font-semibold text-atelier-accent">
                    <span>AI Try-On: {garment.name}</span>
                    <span>{garment.gsmRange}</span>
                  </div>
                  <img
                    src={outputUrl}
                    alt={`AI Virtual Fit result for ${garment.name}`}
                    className="h-80 w-full object-cover"
                  />
                </div>
              </div>

              {appliedPrompts.length > 0 && (
                <div className="rounded-lg border border-atelier-border bg-atelier-bg px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-atelier-ink">
                    Applied Customisations:
                  </span>{" "}
                  <span className="text-atelier-secondary">
                    {appliedPrompts.join(" → ")}
                  </span>
                </div>
              )}

              <CustomizationPromptBox
                title="Customise This Look with FASHN AI"
                helperText="Comment on any color, graphic/embroidery placement, sleeve cut, or styling change. FASHN AI will update this garment preview and attach your notes to your RFQ."
                value={editPrompt}
                onChange={onEditPromptChange}
                isSubmitting={isLoading}
                submitLabel="Apply AI Customisation"
                onSubmit={onApplyEdit}
              />
            </div>
          )}

          {!isLoading && !outputUrl && (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-atelier-border bg-atelier-bg p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-atelier-surface border border-atelier-border">
                <Sparkles className="h-5 w-5 text-atelier-copper" />
              </div>
              <p className="mt-4 text-sm font-semibold text-atelier-ink">
                Side-by-side preview appears here
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-atelier-secondary">
                Select a base block on the left, upload a model photo, accept
                the privacy notice, and click{" "}
                <strong>Generate Virtual Fit</strong>.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-atelier-border pt-4">
        <div className="text-xs text-atelier-secondary">
          Sample price:{" "}
          <strong className="font-mono text-atelier-ink">
            ${garment.samplePriceUsd} USD
          </strong>{" "}
          (credited on bulk) &bull; Lead time:{" "}
          <strong className="font-mono text-atelier-ink">
            {garment.sampleLeadDays}
          </strong>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {outputUrl && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-atelier-border px-3 py-2 text-xs font-medium text-atelier-ink hover:bg-atelier-muted"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Another
            </button>
          )}
          <Link
            href={rfqHref}
            className="inline-flex items-center gap-1.5 rounded-md bg-atelier-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-atelier-accent-hover sm:text-sm"
          >
            Order Sample / Request Quote
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
