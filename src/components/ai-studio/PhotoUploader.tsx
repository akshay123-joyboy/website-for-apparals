"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { UploadCloud, X, ShieldAlert } from "lucide-react";

const MAX_BYTES = 4 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface PhotoUploaderProps {
  previewUrl: string | null;
  fileName: string | null;
  consentAccepted: boolean;
  onConsentChange: (checked: boolean) => void;
  onFileSelected: (file: File | null, error?: string) => void;
}

export function PhotoUploader({
  previewUrl,
  fileName,
  consentAccepted,
  onConsentChange,
  onFileSelected,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  function handleIncomingFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      onFileSelected(null, "Please upload a JPG, PNG, or WebP photo.");
      return;
    }
    if (file.size > MAX_BYTES) {
      onFileSelected(null, "Photo must be under 4 MB.");
      return;
    }
    onFileSelected(file);
  }

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h2 className="text-base font-semibold text-atelier-ink">
          2. Upload Buyer or Model Photo
        </h2>
        <span className="font-mono text-xs text-atelier-secondary">
          JPG / PNG / WebP &le; 4 MB
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleIncomingFile(e.dataTransfer.files?.[0]);
        }}
        className={`mt-3 rounded-xl border-2 border-dashed p-5 text-center transition ${
          dragging
            ? "border-atelier-accent bg-atelier-muted/70"
            : "border-atelier-border bg-atelier-surface"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleIncomingFile(e.target.files?.[0])}
        />

        {previewUrl ? (
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:text-left">
            <img
              src={previewUrl}
              alt="Uploaded model preview"
              className="h-28 w-24 rounded-lg border border-atelier-border object-cover"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-atelier-ink">
                {fileName || "Selected photo"}
              </p>
              <p className="mt-1 text-xs text-atelier-secondary">
                Tip: Front-facing, well-lit full or upper-body photos produce
                the cleanest silhouette drape.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="rounded-md border border-atelier-border px-3 py-1.5 text-xs font-medium text-atelier-ink hover:bg-atelier-muted"
                >
                  Replace photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (inputRef.current) inputRef.current.value = "";
                    onFileSelected(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center py-4"
          >
            <UploadCloud className="h-8 w-8 text-atelier-accent" />
            <span className="mt-2 text-sm font-medium text-atelier-ink">
              Click to upload or drag &amp; drop a model photo
            </span>
            <span className="mt-1 text-xs text-atelier-secondary">
              Use a clear studio or lookbook pose for best results
            </span>
          </button>
        )}
      </div>

      <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-atelier-border bg-atelier-muted/60 p-3 text-xs leading-relaxed text-atelier-secondary">
        <input
          type="checkbox"
          checked={consentAccepted}
          onChange={(e) => onConsentChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-atelier-border text-atelier-accent focus:ring-atelier-accent"
        />
        <span>
          <strong className="font-semibold text-atelier-ink">
            Photo Privacy Confirmation:
          </strong>{" "}
          I confirm I have permission to use this photo. Uploaded photos are not
          stored on {`Meridian Atelier's`} servers and are sent ephemerally to
          FASHN AI solely to generate this preview.{" "}
          <Link
            href="/privacy-policy"
            className="font-medium text-atelier-accent underline"
          >
            Read Privacy Policy
          </Link>
          .
        </span>
      </label>

      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-atelier-secondary">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-atelier-copper" />
        AI previews illustrate silhouette &amp; drape only—always confirm exact
        GSM, shrinkage, and handfeel with a physical fit sample.
      </p>
    </div>
  );
}
