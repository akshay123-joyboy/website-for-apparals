import { NextResponse } from "next/server";
import {
  getCatalog,
  saveCatalog,
  saveCatalogImage,
  slugify,
} from "@/lib/catalog";
import type { BaseGarment, GarmentCategory } from "@/types/apparel";

export const runtime = "nodejs";

function parseList(raw: string): string[] {
  return raw
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const existingId = String(formData.get("id") ?? "").trim();
    const imageFile = formData.get("image");
    const catalog = await getCatalog();

    // Quick image replacement on an existing product
    if (existingId && !formData.get("name")) {
      const idx = catalog.garments.findIndex((g) => g.id === existingId);
      if (idx === -1) {
        return NextResponse.json(
          { error: "Product not found." },
          { status: 404 }
        );
      }
      if (!(imageFile instanceof File) || imageFile.size === 0) {
        return NextResponse.json(
          { error: "Please select an image file to upload." },
          { status: 400 }
        );
      }
      const imagePath = await saveCatalogImage(imageFile, "products");
      catalog.garments[idx] = { ...catalog.garments[idx], imagePath };
      await saveCatalog(catalog);
      return NextResponse.json({ garment: catalog.garments[idx] });
    }

    const name = String(formData.get("name") ?? "").trim();
    if (name.length < 2) {
      return NextResponse.json(
        { error: "Product name is required (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!(imageFile instanceof File) || imageFile.size === 0) {
      return NextResponse.json(
        { error: "Please upload a product photo (JPG, PNG, or WebP)." },
        { status: 400 }
      );
    }

    const categoryRaw = String(formData.get("category") ?? "tops").trim();
    const category: GarmentCategory =
      categoryRaw === "bottoms" || categoryRaw === "one-pieces"
        ? categoryRaw
        : "tops";

    const silhouetteType =
      String(formData.get("silhouetteType") ?? "").trim() || "Casual Wear Block";
    const gsmRange =
      String(formData.get("gsmRange") ?? "").trim() || "220–260 GSM";
    const defaultFabricId =
      String(formData.get("defaultFabricId") ?? "").trim() ||
      catalog.fabrics[0]?.id ||
      "combed-organic-jersey";
    const moqUnits = Math.max(
      1,
      Number.parseInt(String(formData.get("moqUnits") ?? "50"), 10) || 50
    );
    const sampleLeadDays =
      String(formData.get("sampleLeadDays") ?? "").trim() || "7–10 days";
    const bulkLeadDays =
      String(formData.get("bulkLeadDays") ?? "").trim() || "21–28 days";
    const samplePriceUsd = Math.max(
      1,
      Number.parseInt(String(formData.get("samplePriceUsd") ?? "45"), 10) || 45
    );
    const fitNotes =
      String(formData.get("fitNotes") ?? "").trim() ||
      "Export-grade casual wear construction with customizable fit and branding.";
    const customizableOptionsRaw = String(
      formData.get("customizableOptions") ?? ""
    ).trim();
    const customizableOptions = customizableOptionsRaw
      ? parseList(customizableOptionsRaw)
      : [
          "Custom Pantone garment dye",
          "Woven neck & care labels",
          "Screen print / embroidery",
        ];

    const imagePath = await saveCatalogImage(imageFile, "products");

    let baseSlug = slugify(name);
    if (catalog.garments.some((g) => g.slug === baseSlug || g.id === baseSlug)) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const garment: BaseGarment = {
      id: baseSlug,
      slug: baseSlug,
      name,
      category,
      silhouetteType,
      gsmRange,
      defaultFabricId,
      moqUnits,
      sampleLeadDays,
      bulkLeadDays,
      samplePriceUsd,
      imagePath,
      fitNotes,
      customizableOptions,
    };

    catalog.garments.unshift(garment);
    await saveCatalog(catalog);

    return NextResponse.json({ garment }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Missing product id." }, { status: 400 });
  }

  const catalog = await getCatalog();
  if (catalog.garments.length <= 1) {
    return NextResponse.json(
      { error: "At least one product must remain in the catalog." },
      { status: 400 }
    );
  }

  const next = catalog.garments.filter((g) => g.id !== id);
  if (next.length === catalog.garments.length) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  catalog.garments = next;
  await saveCatalog(catalog);
  return NextResponse.json({ ok: true });
}
