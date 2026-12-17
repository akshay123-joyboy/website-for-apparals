"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  FileDown,
  Loader2,
  Upload,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { BASE_GARMENTS } from "@/data/garments";
import { FABRICS } from "@/data/fabrics";
import { SITE_CONFIG } from "@/data/site";
import type { BaseGarment, FabricSpec, RfqSubmissionResult } from "@/types/apparel";

export function RfqForm() {
  const searchParams = useSearchParams();

  const initialGarment = searchParams.get("garment") ?? "";
  const initialFabric = searchParams.get("fabric") ?? "";
  const initialTryOnId = searchParams.get("tryonId") ?? "";
  const initialCustomNotes = searchParams.get("customNotes") ?? "";
  const initialTier =
    searchParams.get("tier") === "cut-and-sew"
      ? "cut-and-sew"
      : "base-silhouette";

  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [destinationCountry, setDestinationCountry] = useState<
    "UK" | "CA" | "ZA" | "Other"
  >("UK");
  const [serviceTier, setServiceTier] = useState<
    "base-silhouette" | "cut-and-sew"
  >(initialTier);
  const [garmentSlug, setGarmentSlug] = useState(initialGarment);
  const [fabricSlug, setFabricSlug] = useState(initialFabric);
  const [estimatedQuantity, setEstimatedQuantity] = useState("100");
  const [incoterm, setIncoterm] = useState("DAP / DDP Air Express");
  const [sizeBreakdown, setSizeBreakdown] = useState(
    "S: 20%, M: 35%, L: 30%, XL: 15%"
  );
  const [measurementsSummary, setMeasurementsSummary] = useState("");
  const [notes, setNotes] = useState(
    initialCustomNotes
      ? `AI Studio Customisation Requests:\n- ${initialCustomNotes.split(" | ").join("\n- ")}\n\n`
      : ""
  );
  const [tryOnJobId, setTryOnJobId] = useState(initialTryOnId);
  const [techPackFile, setTechPackFile] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState("");

  const [garments, setGarments] = useState<BaseGarment[]>(BASE_GARMENTS);
  const [fabrics, setFabrics] = useState<FabricSpec[]>(FABRICS);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RfqSubmissionResult | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/catalog", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.garments) && data.garments.length) {
          setGarments(data.garments);
        }
        if (Array.isArray(data.fabrics) && data.fabrics.length) {
          setFabrics(data.fabrics);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialGarment) setGarmentSlug(initialGarment);
    if (initialFabric) setFabricSlug(initialFabric);
    if (initialTryOnId) setTryOnJobId(initialTryOnId);
    if (initialCustomNotes) {
      setNotes(
        `AI Studio Customisation Requests:\n- ${initialCustomNotes.split(" | ").join("\n- ")}\n\n`
      );
    }
  }, [initialGarment, initialFabric, initialTryOnId, initialCustomNotes]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("companyName", companyName);
      formData.append("contactName", contactName);
      formData.append("email", email);
      formData.append("whatsapp", whatsapp);
      formData.append("destinationCountry", destinationCountry);
      formData.append("serviceTier", serviceTier);
      formData.append("garmentSlug", garmentSlug);
      formData.append("fabricSlug", fabricSlug);
      formData.append("estimatedQuantity", estimatedQuantity);
      formData.append("incoterm", incoterm);
      formData.append("sizeBreakdown", sizeBreakdown);
      formData.append("measurementsSummary", measurementsSummary);
      formData.append("notes", notes);
      formData.append("tryOnJobId", tryOnJobId);
      formData.append("website", honeypot);
      if (techPackFile) {
        formData.append("techPack", techPackFile);
      }

      const res = await fetch("/api/rfq", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as Partial<RfqSubmissionResult> & {
        error?: string;
      };

      if (!res.ok || !payload.referenceId) {
        throw new Error(payload.error || "Unable to submit quote request.");
      }

      setResult({
        referenceId: payload.referenceId,
        submittedAtIso: payload.submittedAtIso || new Date().toISOString(),
        message: payload.message || "Quote request received.",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit quote request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-xl border border-atelier-accent/30 bg-atelier-surface p-8 shadow-sm">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-atelier-accent" />
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-atelier-copper">
              Reference ID: {result.referenceId}
            </p>
            <h2 className="mt-1 font-serif text-2xl text-atelier-ink">
              Your Quote Request Is Confirmed
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-atelier-secondary">
              {result.message}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-atelier-border bg-atelier-bg p-4 text-sm text-atelier-ink">
          <p className="font-semibold">Need an expedited fabric recommendation?</p>
          <p className="mt-1 text-xs text-atelier-secondary">
            Message our export desk on WhatsApp with reference{" "}
            <span className="font-mono font-semibold text-atelier-ink">
              {result.referenceId}
            </span>
            .
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={SITE_CONFIG.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-atelier-accent px-4 py-2 text-xs font-semibold text-white hover:bg-atelier-accent-hover"
            >
              Message on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setNotes("");
                setTechPackFile(null);
              }}
              className="rounded-md border border-atelier-border px-4 py-2 text-xs font-medium text-atelier-ink hover:bg-atelier-muted"
            >
              Submit Another Style
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-atelier-border bg-atelier-surface p-6 shadow-sm sm:p-8"
    >
      {/* Hidden anti-spam honeypot */}
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {(initialGarment || initialTryOnId || initialCustomNotes) && (
        <div className="flex items-start gap-2.5 rounded-lg border border-atelier-accent/30 bg-atelier-muted/60 p-3.5 text-xs text-atelier-ink">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-atelier-copper" />
          <div>
            <span className="font-semibold">Pre-filled from AI Fit Studio:</span>{" "}
            {initialGarment || "Custom silhouette"}
            {initialTryOnId ? ` (Try-On Ref: ${initialTryOnId})` : ""}
            {initialCustomNotes
              ? ` — Customisations carried into brief below`
              : ""}
            . Adjust quantities, fabric, or sizing below.
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Brand / Company Name *
          </label>
          <input
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g., Northbank Studio Ltd"
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Full name"
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Business Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="founder@yourbrand.co.uk"
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            WhatsApp Number (Optional)
          </label>
          <input
            type="text"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+44 7700 900077"
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Export Destination *
          </label>
          <select
            value={destinationCountry}
            onChange={(e) =>
              setDestinationCountry(
                e.target.value as "UK" | "CA" | "ZA" | "Other"
              )
            }
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          >
            <option value="UK">United Kingdom (UK)</option>
            <option value="CA">Canada (CA)</option>
            <option value="ZA">South Africa (ZA)</option>
            <option value="Other">Other International</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Manufacturing Tier *
          </label>
          <select
            value={serviceTier}
            onChange={(e) =>
              setServiceTier(
                e.target.value as "base-silhouette" | "cut-and-sew"
              )
            }
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          >
            <option value="base-silhouette">
              Tier 1: Base Silhouette (50+ MOQ)
            </option>
            <option value="cut-and-sew">
              Tier 2: Custom Cut &amp; Sew (100+ MOQ)
            </option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Estimated Units *
          </label>
          <input
            type="number"
            min={25}
            max={100000}
            required
            value={estimatedQuantity}
            onChange={(e) => setEstimatedQuantity(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 font-mono text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Base Silhouette
          </label>
          <select
            value={garmentSlug}
            onChange={(e) => setGarmentSlug(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          >
            <option value="">Custom Tech Pack / Other</option>
            {garments.map((g) => (
              <option key={g.id} value={g.slug}>
                {g.name} ({g.gsmRange})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Preferred Textile
          </label>
          <select
            value={fabricSlug}
            onChange={(e) => setFabricSlug(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          >
            <option value="">Recommend best mill fabric</option>
            {fabrics.map((f) => (
              <option key={f.id} value={f.slug}>
                {f.name} ({f.gsm})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Shipping Incoterm
          </label>
          <select
            value={incoterm}
            onChange={(e) => setIncoterm(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          >
            <option value="DAP / DDP Air Express">
              DAP / DDP Air Express (DHL/FedEx)
            </option>
            <option value="FOB">FOB (Port of Origin)</option>
            <option value="CIF">CIF (Air / Sea Port)</option>
            <option value="Not Sure">Not Sure — Advise Best Option</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Size Grading / Ratio
          </label>
          <input
            type="text"
            value={sizeBreakdown}
            onChange={(e) => setSizeBreakdown(e.target.value)}
            placeholder="e.g., S: 20, M: 30, L: 30, XL: 20"
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Key Measurements (if no Tech Pack)
          </label>
          <input
            type="text"
            value={measurementsSummary}
            onChange={(e) => setMeasurementsSummary(e.target.value)}
            placeholder="e.g., Size M chest 58 cm, length 71 cm"
            className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
          />
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
            Attach Tech Pack, Sketch, or Spec Sheet (Optional, &le; 4 MB)
          </label>
          <a
            href="/docs/measurement-guide.pdf"
            download
            className="inline-flex items-center gap-1 text-xs font-medium text-atelier-accent hover:underline"
          >
            <FileDown className="h-3.5 w-3.5" />
            Download Measurement Guide PDF
          </a>
        </div>

        <label className="mt-1.5 flex cursor-pointer items-center justify-between rounded-md border border-dashed border-atelier-border bg-atelier-bg px-4 py-3 text-xs text-atelier-secondary hover:border-atelier-accent">
          <span className="flex items-center gap-2">
            <Upload className="h-4 w-4 text-atelier-accent" />
            {techPackFile
              ? `${techPackFile.name} (${(techPackFile.size / 1024).toFixed(0)} KB)`
              : "Upload PDF, PNG, JPG, WebP, XLSX, or CSV"}
          </span>
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.xlsx,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              if (f && f.size > 4 * 1024 * 1024) {
                setError("Tech pack file must be under 4 MB.");
                return;
              }
              setError(null);
              setTechPackFile(f);
            }}
          />
          <span className="font-semibold text-atelier-ink">Browse</span>
        </label>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wide text-atelier-secondary">
          Style, Fabric GSM, Prints &amp; Labeling Brief *
        </label>
        <textarea
          required
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Tell us your target Pantone colors, print/embroidery placements, woven neck labels, or whether you want a physical fit sample first."
          className="mt-1.5 w-full rounded-md border border-atelier-border bg-atelier-bg px-3 py-2 text-sm text-atelier-ink focus:border-atelier-accent focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-atelier-accent px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-atelier-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending Tech Pack &amp; Specs…
          </>
        ) : (
          "Submit RFQ — Get Quote Within 24 Hours"
        )}
      </button>
    </form>
  );
}
