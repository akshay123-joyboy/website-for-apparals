import { NextResponse } from "next/server";
import {
  getCatalog,
  saveCatalog,
  saveCatalogImage,
  slugify,
} from "@/lib/catalog";
import type { FabricSpec } from "@/types/apparel";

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

    // Quick real-apparel photo replacement on an existing fabric
    if (existingId && !formData.get("name")) {
      const idx = catalog.fabrics.findIndex((f) => f.id === existingId);
      if (idx === -1) {
        return NextResponse.json(
          { error: "Fabric entry not found." },
          { status: 404 }
        );
      }
      if (!(imageFile instanceof File) || imageFile.size === 0) {
        return NextResponse.json(
          { error: "Please select an image file to upload." },
          { status: 400 }
        );
      }
      const swatchImagePath = await saveCatalogImage(imageFile, "fabrics");
      catalog.fabrics[idx] = { ...catalog.fabrics[idx], swatchImagePath };
      await saveCatalog(catalog);
      return NextResponse.json({ fabric: catalog.fabrics[idx] });
    }

    const name = String(formData.get("name") ?? "").trim();
    if (name.length < 2) {
      return NextResponse.json(
        { error: "Fabric / apparel title is required (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!(imageFile instanceof File) || imageFile.size === 0) {
      return NextResponse.json(
        { error: "Please upload a real apparel / fabric photo (JPG, PNG, or WebP)." },
        { status: 400 }
      );
    }

    const composition =
      String(formData.get("composition") ?? "").trim() || "100% Combed Cotton";
    const weaveType =
      String(formData.get("weaveType") ?? "").trim() || "Knitted / Woven";
    const gsm = String(formData.get("gsm") ?? "").trim() || "240–280 GSM";
    const shrinkageRate =
      String(formData.get("shrinkageRate") ?? "").trim() || "< 3% (Bio-washed)";
    const bestForRaw = String(formData.get("bestFor") ?? "").trim();
    const bestFor = bestForRaw
      ? parseList(bestForRaw)
      : ["Casual Wear", "Tees", "Hoodies"];
    const certsRaw = String(formData.get("certifications") ?? "").trim();
    const certifications = certsRaw
      ? parseList(certsRaw)
      : ["OEKO-TEX Standard 100"];
    const description =
      String(formData.get("description") ?? "").trim() ||
      "Real apparel fabric sample manufactured in Tirupur, Tamil Nadu for export casual wear.";

    const swatchImagePath = await saveCatalogImage(imageFile, "fabrics");

    let baseSlug = slugify(name);
    if (catalog.fabrics.some((f) => f.slug === baseSlug || f.id === baseSlug)) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const fabric: FabricSpec = {
      id: baseSlug,
      slug: baseSlug,
      name,
      composition,
      weaveType,
      gsm,
      shrinkageRate,
      swatchImagePath,
      bestFor,
      certifications,
      description,
    };

    catalog.fabrics.unshift(fabric);
    await saveCatalog(catalog);

    return NextResponse.json({ fabric }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save fabric entry.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Missing fabric id." }, { status: 400 });
  }

  const catalog = await getCatalog();
  if (catalog.fabrics.length <= 1) {
    return NextResponse.json(
      { error: "At least one fabric entry must remain in the catalog." },
      { status: 400 }
    );
  }

  const next = catalog.fabrics.filter((f) => f.id !== id);
  if (next.length === catalog.fabrics.length) {
    return NextResponse.json({ error: "Fabric not found." }, { status: 404 });
  }

  catalog.fabrics = next;
  await saveCatalog(catalog);
  return NextResponse.json({ ok: true });
}
