import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { BASE_GARMENTS } from "@/data/garments";
import { FABRICS } from "@/data/fabrics";
import { ALLOWED_TRYON_MIME_TYPES, validateImageMagicBytes } from "@/lib/validators";
import type { BaseGarment, FabricSpec } from "@/types/apparel";

export interface CatalogData {
  garments: BaseGarment[];
  fabrics: FabricSpec[];
}

const CATALOG_PATH = path.resolve(process.cwd(), "data", "catalog.json");
const UPLOADS_ROOT = path.resolve(process.cwd(), "public", "uploads");
export const MAX_CATALOG_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `item-${Date.now()}`;
}

export async function getCatalog(): Promise<CatalogData> {
  try {
    const raw = await fs.readFile(CATALOG_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<CatalogData>;
    return {
      garments: Array.isArray(parsed.garments) ? parsed.garments : [...BASE_GARMENTS],
      fabrics: Array.isArray(parsed.fabrics) ? parsed.fabrics : [...FABRICS],
    };
  } catch {
    return {
      garments: [...BASE_GARMENTS],
      fabrics: [...FABRICS],
    };
  }
}

export async function saveCatalog(catalog: CatalogData): Promise<void> {
  const dir = path.dirname(CATALOG_PATH);
  await fs.mkdir(dir, { recursive: true });
  const tmpPath = `${CATALOG_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(catalog, null, 2), "utf-8");
  await fs.rename(tmpPath, CATALOG_PATH);
}

export async function getGarmentByIdOrSlug(
  idOrSlug: string
): Promise<BaseGarment | undefined> {
  const { garments } = await getCatalog();
  return garments.find((g) => g.slug === idOrSlug || g.id === idOrSlug);
}

export async function saveCatalogImage(
  file: File,
  subdir: "products" | "fabrics"
): Promise<string> {
  if (!ALLOWED_TRYON_MIME_TYPES.has(file.type)) {
    throw new Error("Unsupported image format. Please use JPG, PNG, or WebP.");
  }
  if (file.size === 0 || file.size > MAX_CATALOG_IMAGE_BYTES) {
    throw new Error("Image must be under 5 MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!validateImageMagicBytes(buffer, file.type)) {
    throw new Error("Uploaded file contents do not match a valid image.");
  }

  const ext =
    file.type === "image/jpeg"
      ? ".jpg"
      : file.type === "image/webp"
        ? ".webp"
        : ".png";

  const targetDir = path.join(UPLOADS_ROOT, subdir);
  await fs.mkdir(targetDir, { recursive: true });

  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const fullPath = path.join(targetDir, filename);
  await fs.writeFile(fullPath, buffer);

  return `/uploads/${subdir}/${filename}`;
}
