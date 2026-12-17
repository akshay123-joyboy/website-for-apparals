"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Upload,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Shirt,
  Layers,
  ArrowRight,
  Loader2,
} from "lucide-react";
import type { BaseGarment, FabricSpec, GarmentCategory } from "@/types/apparel";

export default function ManageCatalogPage() {
  const [activeTab, setActiveTab] = useState<"products" | "fabrics">("products");
  const [garments, setGarments] = useState<BaseGarment[]>([]);
  const [fabrics, setFabrics] = useState<FabricSpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Product form state
  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState<GarmentCategory>("tops");
  const [pSilhouette, setPSilhouette] = useState("");
  const [pGsm, setPGsm] = useState("240–280 GSM");
  const [pFabricId, setPFabricId] = useState("");
  const [pMoq, setPMoq] = useState("50");
  const [pSampleDays, setPSampleDays] = useState("7–10 days");
  const [pBulkDays, setPBulkDays] = useState("21–28 days");
  const [pSamplePrice, setPSamplePrice] = useState("45");
  const [pFitNotes, setPFitNotes] = useState("");
  const [pOptions, setPOptions] = useState(
    "Custom Pantone garment dye, Woven neck & care labels, Screen print / embroidery"
  );
  const [pImage, setPImage] = useState<File | null>(null);
  const [pPreview, setPPreview] = useState<string | null>(null);
  const [pSubmitting, setPSubmitting] = useState(false);

  // Fabric / Real Apparel form state
  const [fName, setFName] = useState("");
  const [fComposition, setFComposition] = useState("100% Combed Cotton");
  const [fWeave, setFWeave] = useState("Single Jersey Knit");
  const [fGsm, setFGsm] = useState("240–280 GSM");
  const [fShrinkage, setFShrinkage] = useState("< 3% (Bio-washed)");
  const [fBestFor, setFBestFor] = useState("Casual Tees, Polos, Hoodies");
  const [fCerts, setFCerts] = useState("OEKO-TEX Standard 100, GOTS");
  const [fDesc, setFDesc] = useState("");
  const [fImage, setFImage] = useState<File | null>(null);
  const [fPreview, setFPreview] = useState<string | null>(null);
  const [fSubmitting, setFSubmitting] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadCatalog() {
    setLoading(true);
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      const data = await res.json();
      setGarments(data.garments ?? []);
      setFabrics(data.fabrics ?? []);
      if (!pFabricId && data.fabrics?.[0]?.id) {
        setPFabricId(data.fabrics[0].id);
      }
    } catch {
      setBanner({ type: "error", text: "Failed to load catalog." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFilePick(
    file: File | null,
    setFile: (f: File | null) => void,
    setPreview: (url: string | null) => void,
    prevUrl: string | null
  ) {
    if (prevUrl) URL.revokeObjectURL(prevUrl);
    if (!file) {
      setFile(null);
      setPreview(null);
      return;
    }
    setFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    if (!pImage) {
      setBanner({ type: "error", text: "Please choose a product photo." });
      return;
    }

    setPSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", pName);
      fd.append("category", pCategory);
      fd.append("silhouetteType", pSilhouette);
      fd.append("gsmRange", pGsm);
      fd.append("defaultFabricId", pFabricId);
      fd.append("moqUnits", pMoq);
      fd.append("sampleLeadDays", pSampleDays);
      fd.append("bulkLeadDays", pBulkDays);
      fd.append("samplePriceUsd", pSamplePrice);
      fd.append("fitNotes", pFitNotes);
      fd.append("customizableOptions", pOptions);
      fd.append("image", pImage);

      const res = await fetch("/api/catalog/garments", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload product.");
      }

      setPName("");
      setPSilhouette("");
      setPFitNotes("");
      handleFilePick(null, setPImage, setPPreview, pPreview);
      setBanner({
        type: "success",
        text: `Added product "${data.garment.name}" to your live catalog.`,
      });
      await loadCatalog();
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setPSubmitting(false);
    }
  }

  async function handleReplaceProductImage(id: string, file: File) {
    setBanner(null);
    setBusyId(id);
    try {
      const fd = new FormData();
      fd.append("id", id);
      fd.append("image", file);
      const res = await fetch("/api/catalog/garments", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update photo.");
      setBanner({
        type: "success",
        text: `Updated photo for "${data.garment.name}".`,
      });
      await loadCatalog();
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Photo update failed.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteProduct(id: string, name: string) {
    setBanner(null);
    setBusyId(id);
    try {
      const res = await fetch(
        `/api/catalog/garments?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete product.");
      setBanner({ type: "success", text: `Removed "${name}".` });
      await loadCatalog();
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddFabric(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    if (!fImage) {
      setBanner({
        type: "error",
        text: "Please choose a real apparel / fabric photo.",
      });
      return;
    }

    setFSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", fName);
      fd.append("composition", fComposition);
      fd.append("weaveType", fWeave);
      fd.append("gsm", fGsm);
      fd.append("shrinkageRate", fShrinkage);
      fd.append("bestFor", fBestFor);
      fd.append("certifications", fCerts);
      fd.append("description", fDesc);
      fd.append("image", fImage);

      const res = await fetch("/api/catalog/fabrics", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload fabric photo.");
      }

      setFName("");
      setFDesc("");
      handleFilePick(null, setFImage, setFPreview, fPreview);
      setBanner({
        type: "success",
        text: `Added "${data.fabric.name}" with real apparel photo.`,
      });
      await loadCatalog();
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setFSubmitting(false);
    }
  }

  async function handleReplaceFabricImage(id: string, file: File) {
    setBanner(null);
    setBusyId(id);
    try {
      const fd = new FormData();
      fd.append("id", id);
      fd.append("image", file);
      const res = await fetch("/api/catalog/fabrics", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update photo.");
      setBanner({
        type: "success",
        text: `Updated real apparel photo for "${data.fabric.name}".`,
      });
      await loadCatalog();
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Photo update failed.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteFabric(id: string, name: string) {
    setBanner(null);
    setBusyId(id);
    try {
      const res = await fetch(
        `/api/catalog/fabrics?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete fabric.");
      setBanner({ type: "success", text: `Removed "${name}".` });
      await loadCatalog();
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <section className="bg-navy-grid border-b border-white/10 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
                <span className="h-px w-6 bg-gold" />
                Dignity &bull; Seller Catalog Manager
              </p>
              <h1 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
                Upload Products &amp; Real Apparel Fabric Photos
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">
                Add your own casual wear products or replace fabric swatches
                with photos of your real apparels. Changes go live across your
                Home page, Products &amp; Fabrics catalog, RFQ form, and AI Fit
                Studio immediately.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/capabilities"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-white/5 px-3.5 py-2 text-xs font-medium text-white hover:border-gold"
              >
                View Catalog Page
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 rounded-md bg-gold px-3.5 py-2 text-xs font-semibold text-navy-950 hover:bg-gold-light"
              >
                Open AI Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {banner && (
          <div
            className={`mb-6 flex items-center gap-2.5 rounded-lg border p-3.5 text-sm ${
              banner.type === "success"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-red-300 bg-red-50 text-red-900"
            }`}
          >
            {banner.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        <div className="mb-8 flex gap-2 border-b border-atelier-border">
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "products"
                ? "border-atelier-accent text-atelier-accent"
                : "border-transparent text-atelier-secondary hover:text-atelier-ink"
            }`}
          >
            <Shirt className="h-4 w-4" />
            Products ({garments.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("fabrics")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "fabrics"
                ? "border-atelier-accent text-atelier-accent"
                : "border-transparent text-atelier-secondary hover:text-atelier-ink"
            }`}
          >
            <Layers className="h-4 w-4" />
            Fabrics &amp; Real Apparel Pics ({fabrics.length})
          </button>
        </div>

        {activeTab === "products" ? (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Add Product Form */}
            <form
              onSubmit={handleAddProduct}
              className="space-y-4 rounded-xl border border-atelier-border bg-atelier-surface p-6 lg:col-span-5"
            >
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-atelier-ink">
                <Plus className="h-5 w-5 text-atelier-accent" />
                Add New Product
              </h2>

              <div>
                <label className="block text-xs font-semibold text-atelier-ink">
                  Product Photo (JPG, PNG, WebP &bull; max 5 MB) *
                </label>
                <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-atelier-border bg-atelier-bg p-4 text-center hover:border-atelier-accent">
                  {pPreview ? (
                    <img
                      src={pPreview}
                      alt="Product preview"
                      className="h-40 w-32 rounded-md object-cover"
                    />
                  ) : (
                    <>
                      <Upload className="h-6 w-6 text-atelier-secondary" />
                      <span className="mt-1.5 text-xs text-atelier-secondary">
                        Click to choose real product image
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) =>
                      handleFilePick(
                        e.target.files?.[0] ?? null,
                        setPImage,
                        setPPreview,
                        pPreview
                      )
                    }
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Heavyweight Polo Tee"
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    AI Try-On Category *
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) =>
                      setPCategory(e.target.value as GarmentCategory)
                    }
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  >
                    <option value="tops">Tops (Tees, Shirts, Hoodies)</option>
                    <option value="bottoms">Bottoms (Trousers, Shorts)</option>
                    <option value="one-pieces">One-Pieces (Co-ords, Dresses)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    Silhouette / Style Type
                  </label>
                  <input
                    type="text"
                    value={pSilhouette}
                    onChange={(e) => setPSilhouette(e.target.value)}
                    placeholder="e.g. Relaxed Casual Fit"
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    GSM Range
                  </label>
                  <input
                    type="text"
                    value={pGsm}
                    onChange={(e) => setPGsm(e.target.value)}
                    placeholder="240–280 GSM"
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    MOQ (Units)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pMoq}
                    onChange={(e) => setPMoq(e.target.value)}
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    Sample Price ($)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pSamplePrice}
                    onChange={(e) => setPSamplePrice(e.target.value)}
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    Default Fabric
                  </label>
                  <select
                    value={pFabricId}
                    onChange={(e) => setPFabricId(e.target.value)}
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  >
                    {fabrics.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    Sample Lead Time
                  </label>
                  <input
                    type="text"
                    value={pSampleDays}
                    onChange={(e) => setPSampleDays(e.target.value)}
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    Bulk Lead Time
                  </label>
                  <input
                    type="text"
                    value={pBulkDays}
                    onChange={(e) => setPBulkDays(e.target.value)}
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-ink">
                  Fit &amp; Construction Notes
                </label>
                <textarea
                  rows={2}
                  value={pFitNotes}
                  onChange={(e) => setPFitNotes(e.target.value)}
                  placeholder="Collar details, stitch type, wash finish..."
                  className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-ink">
                  Customizable Options (comma-separated)
                </label>
                <input
                  type="text"
                  value={pOptions}
                  onChange={(e) => setPOptions(e.target.value)}
                  className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                />
              </div>

              <button
                type="submit"
                disabled={pSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-atelier-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-atelier-accent-hover disabled:opacity-60"
              >
                {pSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {pSubmitting ? "Uploading Product..." : "Upload Product"}
              </button>
            </form>

            {/* Existing Products List */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-atelier-ink">
                  Current Products
                </h2>
                <button
                  type="button"
                  onClick={loadCatalog}
                  className="inline-flex items-center gap-1 text-xs font-medium text-atelier-secondary hover:text-atelier-ink"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </button>
              </div>

              {loading ? (
                <p className="text-sm text-atelier-secondary">Loading...</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {garments.map((g) => (
                    <div
                      key={g.id}
                      className="flex flex-col justify-between rounded-xl border border-atelier-border bg-atelier-surface p-4"
                    >
                      <div className="flex gap-3.5">
                        {g.imagePath ? (
                          <img
                            src={g.imagePath}
                            alt={g.name}
                            className="h-24 w-20 shrink-0 rounded-lg border border-atelier-border bg-atelier-bg object-cover"
                          />
                        ) : (
                          <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-atelier-border bg-atelier-bg px-2 text-center text-[11px] text-atelier-secondary">
                            No Photo
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold text-atelier-ink">
                            {g.name}
                          </h3>
                          <p className="text-xs text-atelier-secondary">
                            {g.category} &bull; {g.gsmRange}
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-atelier-copper">
                            MOQ {g.moqUnits} &bull; Sample ${g.samplePriceUsd}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-atelier-border pt-3">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-atelier-border bg-atelier-bg px-2.5 py-1.5 text-xs font-medium text-atelier-ink hover:border-atelier-accent">
                          <Upload className="h-3.5 w-3.5 text-atelier-accent" />
                          {busyId === g.id ? "Uploading..." : "Replace Photo"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            disabled={busyId === g.id}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleReplaceProductImage(g.id, file);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          disabled={busyId === g.id}
                          onClick={() => handleDeleteProduct(g.id, g.name)}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Add Fabric / Real Apparel Photo Form */}
            <form
              onSubmit={handleAddFabric}
              className="space-y-4 rounded-xl border border-atelier-border bg-atelier-surface p-6 lg:col-span-5"
            >
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-atelier-ink">
                <Plus className="h-5 w-5 text-atelier-accent" />
                Add Fabric / Real Apparel Pic
              </h2>

              <div>
                <label className="block text-xs font-semibold text-atelier-ink">
                  Real Apparel / Fabric Photo (JPG, PNG, WebP &bull; max 5 MB) *
                </label>
                <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-atelier-border bg-atelier-bg p-4 text-center hover:border-atelier-accent">
                  {fPreview ? (
                    <img
                      src={fPreview}
                      alt="Real apparel preview"
                      className="h-40 w-full rounded-md object-cover"
                    />
                  ) : (
                    <>
                      <Upload className="h-6 w-6 text-atelier-secondary" />
                      <span className="mt-1.5 text-xs text-atelier-secondary">
                        Click to upload photo of real apparel
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) =>
                      handleFilePick(
                        e.target.files?.[0] ?? null,
                        setFImage,
                        setFPreview,
                        fPreview
                      )
                    }
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-ink">
                  Fabric / Apparel Title *
                </label>
                <input
                  type="text"
                  required
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  placeholder="e.g. 260 GSM Bio-Washed Pique Polo"
                  className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    Composition
                  </label>
                  <input
                    type="text"
                    value={fComposition}
                    onChange={(e) => setFComposition(e.target.value)}
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    GSM
                  </label>
                  <input
                    type="text"
                    value={fGsm}
                    onChange={(e) => setFGsm(e.target.value)}
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    Knit / Weave Type
                  </label>
                  <input
                    type="text"
                    value={fWeave}
                    onChange={(e) => setFWeave(e.target.value)}
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-atelier-ink">
                    Shrinkage Rate
                  </label>
                  <input
                    type="text"
                    value={fShrinkage}
                    onChange={(e) => setFShrinkage(e.target.value)}
                    className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-ink">
                  Best For (comma-separated)
                </label>
                <input
                  type="text"
                  value={fBestFor}
                  onChange={(e) => setFBestFor(e.target.value)}
                  className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-ink">
                  Certifications (comma-separated)
                </label>
                <input
                  type="text"
                  value={fCerts}
                  onChange={(e) => setFCerts(e.target.value)}
                  className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-ink">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={fDesc}
                  onChange={(e) => setFDesc(e.target.value)}
                  placeholder="Handfeel, wash finish, and export suitability..."
                  className="mt-1 w-full rounded-md border border-atelier-border bg-white px-3 py-2 text-sm text-atelier-ink"
                />
              </div>

              <button
                type="submit"
                disabled={fSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-atelier-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-atelier-accent-hover disabled:opacity-60"
              >
                {fSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {fSubmitting
                  ? "Uploading Photo..."
                  : "Upload Fabric / Apparel Pic"}
              </button>
            </form>

            {/* Existing Fabrics List */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-atelier-ink">
                  Current Fabrics &amp; Apparel Photos
                </h2>
                <button
                  type="button"
                  onClick={loadCatalog}
                  className="inline-flex items-center gap-1 text-xs font-medium text-atelier-secondary hover:text-atelier-ink"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </button>
              </div>

              {loading ? (
                <p className="text-sm text-atelier-secondary">Loading...</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {fabrics.map((f) => (
                    <div
                      key={f.id}
                      className="flex flex-col justify-between overflow-hidden rounded-xl border border-atelier-border bg-atelier-surface"
                    >
                      {f.swatchImagePath ? (
                        <img
                          src={f.swatchImagePath}
                          alt={f.name}
                          className="h-36 w-full border-b border-atelier-border object-cover"
                        />
                      ) : (
                        <div className="flex h-36 w-full items-center justify-center border-b border-atelier-border bg-atelier-bg px-3 text-center text-xs text-atelier-secondary">
                          No Real Apparel Photo Yet
                        </div>
                      )}
                      <div className="p-4">
                        <span className="font-mono text-[11px] font-semibold text-atelier-copper">
                          {f.gsm}
                        </span>
                        <h3 className="mt-0.5 text-sm font-semibold text-atelier-ink">
                          {f.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-atelier-secondary">
                          {f.composition}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-atelier-border pt-3">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-atelier-border bg-atelier-bg px-2.5 py-1.5 text-xs font-medium text-atelier-ink hover:border-atelier-accent">
                            <Upload className="h-3.5 w-3.5 text-atelier-accent" />
                            {busyId === f.id
                              ? "Uploading..."
                              : "Upload Real Apparel Pic"}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              disabled={busyId === f.id}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleReplaceFabricImage(f.id, file);
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            disabled={busyId === f.id}
                            onClick={() => handleDeleteFabric(f.id, f.name)}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
