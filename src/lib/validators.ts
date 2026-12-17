import { z } from "zod";
import { BASE_GARMENTS } from "@/data/garments";

export const MAX_TRYON_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
export const MAX_TECH_PACK_BYTES = 4 * 1024 * 1024; // 4 MB (fits serverless limits)

export const ALLOWED_TRYON_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const ALLOWED_TECH_PACK_EXTENSIONS = new Set([
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".xlsx",
  ".csv",
]);

export const rfqFormSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Brand or company name is required.")
    .max(120),
  contactName: z.string().trim().min(2, "Your name is required.").max(100),
  email: z.string().trim().email("Enter a valid business email address."),
  whatsapp: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default(""),
  destinationCountry: z.enum(["UK", "CA", "ZA", "Other"], {
    errorMap: () => ({ message: "Select a valid export destination." }),
  }),
  serviceTier: z.enum(["base-silhouette", "cut-and-sew"], {
    errorMap: () => ({ message: "Select a manufacturing tier." }),
  }),
  garmentSlug: z.string().trim().max(80).optional().default(""),
  fabricSlug: z.string().trim().max(80).optional().default(""),
  estimatedQuantity: z.coerce
    .number()
    .int()
    .min(25, "Minimum sample/pilot inquiry quantity is 25 units.")
    .max(100000, "Please enter a realistic unit quantity."),
  incoterm: z
    .enum(["DAP / DDP Air Express", "FOB", "CIF", "Not Sure"])
    .optional()
    .default("DAP / DDP Air Express"),
  sizeBreakdown: z.string().trim().max(300).optional().default(""),
  measurementsSummary: z.string().trim().max(1500).optional().default(""),
  notes: z
    .string()
    .trim()
    .min(10, "Please describe your garment, target GSM, or branding details.")
    .max(3000),
  tryOnJobId: z.string().trim().max(120).optional().default(""),
  website: z.string().max(200).optional().default(""), // Honeypot anti-spam field
});

export type RfqFormInput = z.infer<typeof rfqFormSchema>;

export const tryOnMetaSchema = z.object({
  garmentId: z
    .string()
    .trim()
    .refine(
      (id) => BASE_GARMENTS.some((g) => g.id === id || g.slug === id),
      "Selected garment does not exist."
    ),
  consent: z.literal("true", {
    errorMap: () => ({
      message: "Please confirm photo processing consent before running Try-On.",
    }),
  }),
  customPrompt: z
    .string()
    .trim()
    .max(400, "Customisation instructions must be 400 characters or fewer.")
    .optional()
    .default(""),
});

export const tryOnEditSchema = z.object({
  imageUrl: z
    .string()
    .trim()
    .url("Valid preview image URL is required.")
    .refine((val) => {
      try {
        const parsed = new URL(val);
        return (
          parsed.protocol === "https:" &&
          (parsed.hostname === "fashn.ai" ||
            parsed.hostname.endsWith(".fashn.ai"))
        );
      } catch {
        return false;
      }
    }, "Only FASHN preview URLs can be customized."),
  prompt: z
    .string()
    .trim()
    .min(
      3,
      "Please enter at least 3 characters describing your customisation."
    )
    .max(400, "Customisation instructions must be 400 characters or fewer."),
});

export function validateImageMagicBytes(
  buffer: Buffer,
  declaredMime: string
): boolean {
  if (buffer.length < 12) return false;

  // JPEG: FF D8 FF
  if (
    declaredMime === "image/jpeg" &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return true;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    declaredMime === "image/png" &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }

  // WebP: RIFF....WEBP
  if (
    declaredMime === "image/webp" &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return true;
  }

  return false;
}

export function validateTechPackFile(
  fileName: string,
  buffer: Buffer
): { ok: true; extension: string } | { ok: false; error: string } {
  const lower = fileName.toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  const ext = dotIdx >= 0 ? lower.slice(dotIdx) : "";

  if (!ALLOWED_TECH_PACK_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error:
        "Unsupported tech pack format. Upload PDF, PNG, JPG, WebP, XLSX, or CSV.",
    };
  }

  if (buffer.length === 0 || buffer.length > MAX_TECH_PACK_BYTES) {
    return {
      ok: false,
      error: "Tech pack file must be under 4 MB.",
    };
  }

  if (ext === ".pdf" && buffer.subarray(0, 4).toString("ascii") !== "%PDF") {
    return { ok: false, error: "Invalid PDF file signature." };
  }

  if (ext === ".png" && !validateImageMagicBytes(buffer, "image/png")) {
    return { ok: false, error: "Invalid PNG image signature." };
  }

  if (
    (ext === ".jpg" || ext === ".jpeg") &&
    !validateImageMagicBytes(buffer, "image/jpeg")
  ) {
    return { ok: false, error: "Invalid JPEG image signature." };
  }

  if (ext === ".webp" && !validateImageMagicBytes(buffer, "image/webp")) {
    return { ok: false, error: "Invalid WebP image signature." };
  }

  return { ok: true, extension: ext };
}
