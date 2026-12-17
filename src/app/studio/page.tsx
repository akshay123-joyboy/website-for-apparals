"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Sparkles, Loader2 } from "lucide-react";
import { BASE_GARMENTS, getGarmentBySlug } from "@/data/garments";
import { GarmentPicker } from "@/components/ai-studio/GarmentPicker";
import { PhotoUploader } from "@/components/ai-studio/PhotoUploader";
import { CustomizationPromptBox } from "@/components/ai-studio/CustomizationPromptBox";
import { TryOnPreview } from "@/components/ai-studio/TryOnPreview";
import type {
  BaseGarment,
  TryOnJobStatus,
  TryOnStartResponse,
  TryOnStatusResponse,
} from "@/types/apparel";

function StudioContent() {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get("garment");

  const [garments, setGarments] = useState<BaseGarment[]>(BASE_GARMENTS);
  const [selectedGarment, setSelectedGarment] = useState<BaseGarment>(
    () => (initialSlug && getGarmentBySlug(initialSlug)) || BASE_GARMENTS[0]
  );

  useEffect(() => {
    let active = true;
    fetch("/api/catalog", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.garments?.length) return;
        const list = data.garments as BaseGarment[];
        setGarments(list);
        const matched =
          (initialSlug &&
            list.find((g) => g.slug === initialSlug || g.id === initialSlug)) ||
          list[0];
        if (matched) setSelectedGarment(matched);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialSlug]);

  const [buyerFile, setBuyerFile] = useState<File | null>(null);
  const [buyerPreviewUrl, setBuyerPreviewUrl] = useState<string | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [customPrompt, setCustomPrompt] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [appliedPrompts, setAppliedPrompts] = useState<string[]>([]);

  const [status, setStatus] = useState<TryOnJobStatus | "idle">("idle");
  const [jobId, setJobId] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [remainingRuns, setRemainingRuns] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
      }
    };
  }, []);

  function handleFileSelected(file: File | null, validationError?: string) {
    setErrorMessage(validationError ?? null);
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }

    if (!file) {
      setBuyerFile(null);
      setBuyerPreviewUrl(null);
      return;
    }

    const objUrl = URL.createObjectURL(file);
    previewObjectUrlRef.current = objUrl;
    setBuyerFile(file);
    setBuyerPreviewUrl(objUrl);
    setOutputUrl(null);
    setStatus("idle");
  }

  function clearPolling() {
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }

  async function pollJobStatus(activeJobId: string, attempt = 0) {
    if (attempt > 30) {
      setStatus("failed");
      setErrorMessage(
        "Try-On timed out. Please retry or order a physical sample directly."
      );
      return;
    }

    try {
      const res = await fetch(`/api/try-on/${encodeURIComponent(activeJobId)}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as Partial<TryOnStatusResponse> & {
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || "Unable to poll AI Try-On status.");
      }

      const nextStatus = data.status ?? "processing";
      setStatus(nextStatus);

      if (nextStatus === "completed" && data.outputUrls?.[0]) {
        setOutputUrl(data.outputUrls[0]);
        return;
      }

      if (nextStatus === "failed") {
        setErrorMessage(
          data.errorMessage || "AI Try-On failed on this photo. Try a clearer front-facing pose."
        );
        return;
      }

      pollTimerRef.current = setTimeout(() => {
        void pollJobStatus(activeJobId, attempt + 1);
      }, 2500);
    } catch (err) {
      setStatus("failed");
      setErrorMessage(
        err instanceof Error ? err.message : "Status check failed."
      );
    }
  }

  async function handleRunTryOn() {
    if (!buyerFile) {
      setErrorMessage("Please upload a buyer or model photo first.");
      return;
    }
    if (!consentAccepted) {
      setErrorMessage(
        "Please accept the photo privacy confirmation before generating."
      );
      return;
    }

    clearPolling();
    setErrorMessage(null);
    setOutputUrl(null);
    setStatus("starting");

    const trimmedCustom = customPrompt.trim();

    try {
      const formData = new FormData();
      formData.append("photo", buyerFile);
      formData.append("garmentId", selectedGarment.id);
      formData.append("consent", "true");
      if (trimmedCustom) {
        formData.append("customPrompt", trimmedCustom);
      }

      const res = await fetch("/api/try-on", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as Partial<TryOnStartResponse> & {
        error?: string;
      };

      if (!res.ok || !payload.jobId) {
        throw new Error(payload.error || "Failed to start Try-On.");
      }

      setJobId(payload.jobId);
      setAppliedPrompts(trimmedCustom ? [trimmedCustom] : []);
      if (typeof payload.remainingRuns === "number") {
        setRemainingRuns(payload.remainingRuns);
      }
      if (payload.outputUrl) {
        setOutputUrl(payload.outputUrl);
        setStatus("completed");
      } else {
        setStatus("in_queue");
        void pollJobStatus(payload.jobId, 0);
      }
    } catch (err) {
      setStatus("failed");
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to generate preview."
      );
    }
  }

  async function handleApplyEdit() {
    if (!outputUrl) return;
    const trimmed = editPrompt.trim();
    if (trimmed.length < 3) {
      setErrorMessage(
        "Enter at least 3 characters describing your apparel customisation."
      );
      return;
    }

    clearPolling();
    setErrorMessage(null);
    setStatus("starting");

    try {
      const res = await fetch("/api/try-on/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: outputUrl,
          prompt: trimmed,
        }),
      });

      const payload = (await res.json()) as Partial<TryOnStartResponse> & {
        error?: string;
      };

      if (!res.ok || !payload.jobId) {
        throw new Error(
          payload.error || "Failed to apply AI customisation."
        );
      }

      setJobId(payload.jobId);
      setAppliedPrompts((prev) => [...prev, trimmed]);
      setEditPrompt("");
      if (typeof payload.remainingRuns === "number") {
        setRemainingRuns(payload.remainingRuns);
      }
      if (payload.outputUrl) {
        setOutputUrl(payload.outputUrl);
        setStatus("completed");
      } else {
        setStatus("in_queue");
        void pollJobStatus(payload.jobId, 0);
      }
    } catch (err) {
      setStatus("completed");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to apply garment customisation."
      );
    }
  }

  const isGenerating =
    status === "starting" || status === "in_queue" || status === "processing";

  return (
    <div>
      <section className="bg-navy-grid border-b border-white/10 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
            <Sparkles className="h-3.5 w-3.5" />
            Interactive AI Virtual Fit &amp; Customizer Studio
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Preview &amp; customise silhouettes before ordering a sample.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Select an export block, upload a model photo, and type custom colour,
            wash, or embroidery instructions for Gemini AI—then carry your specs
            straight into a sample RFQ.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <GarmentPicker
            garments={garments}
            selectedId={selectedGarment.id}
            onSelect={(g) => {
              setSelectedGarment(g);
              setOutputUrl(null);
              if (status === "completed" || status === "failed") {
                setStatus("idle");
              }
            }}
          />

          <PhotoUploader
            previewUrl={buyerPreviewUrl}
            fileName={buyerFile?.name ?? null}
            consentAccepted={consentAccepted}
            onConsentChange={setConsentAccepted}
            onFileSelected={handleFileSelected}
          />

          <CustomizationPromptBox
            title="3. Customise Garment Comment (Optional)"
            helperText="Describe color, wash, embroidery, or fit tweaks for FASHN AI (uses prompt-guided Try-On when filled, or leave blank for exact base-block drape)."
            value={customPrompt}
            onChange={setCustomPrompt}
            disabled={isGenerating}
          />

          <button
            type="button"
            disabled={isGenerating || !buyerFile || !consentAccepted}
            onClick={handleRunTryOn}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-atelier-accent px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-atelier-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating Virtual Fit…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Virtual Fit Preview
              </>
            )}
          </button>
        </div>

        <div className="lg:col-span-7">
          <TryOnPreview
            garment={selectedGarment}
            buyerPreviewUrl={buyerPreviewUrl}
            status={status}
            outputUrl={outputUrl}
            jobId={jobId}
            remainingRuns={remainingRuns}
            errorMessage={errorMessage}
            editPrompt={editPrompt}
            appliedPrompts={appliedPrompts}
            onEditPromptChange={setEditPrompt}
            onApplyEdit={handleApplyEdit}
            onReset={() => {
              clearPolling();
              setOutputUrl(null);
              setAppliedPrompts([]);
              setEditPrompt("");
              setStatus("idle");
              setErrorMessage(null);
            }}
          />
        </div>
      </div>
      </div>
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-atelier-secondary sm:px-6 lg:px-8">
          Loading AI Fit Studio…
        </div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}
