import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getServerEnv } from "@/lib/env";
import type { GarmentCategory } from "@/types/apparel";

interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType?: string;
    data?: string;
  };
  inline_data?: {
    mime_type?: string;
    data?: string;
  };
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  error?: {
    message?: string;
    code?: number;
  };
}

export function isGeminiConfigured(): boolean {
  return Boolean(getServerEnv().GEMINI_API_KEY.trim());
}

async function readPublicImageBase64(imagePath: string): Promise<{
  mimeType: string;
  data: string;
}> {
  const sanitized = imagePath.replace(/^\/+/, "");
  const fullPath = path.resolve(process.cwd(), "public", sanitized);
  const publicRoot = path.resolve(process.cwd(), "public");

  if (!fullPath.startsWith(publicRoot)) {
    throw new Error("Invalid garment image path.");
  }

  const fileBuffer = await fs.readFile(fullPath);
  const ext = path.extname(fullPath).toLowerCase();
  const mimeType =
    ext === ".jpg" || ext === ".jpeg"
      ? "image/jpeg"
      : ext === ".webp"
        ? "image/webp"
        : "image/png";

  return {
    mimeType,
    data: fileBuffer.toString("base64"),
  };
}

function parseDataUri(dataUri: string): { mimeType: string; data: string } {
  const match = dataUri.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid preview image data URI.");
  }
  return { mimeType: match[1], data: match[2] };
}

async function callGeminiImageModel(
  parts: Array<
    | { text: string }
    | { inline_data: { mime_type: string; data: string } }
  >
): Promise<{ jobId: string; outputUrl: string }> {
  const env = getServerEnv();
  const apiKey = env.GEMINI_API_KEY.trim();

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add it to your environment variables to enable AI Try-On."
    );
  }

  const model = env.GEMINI_TRYON_MODEL.trim() || "gemini-2.5-flash-image";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        responseModalities: ["IMAGE"],
      },
    }),
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => ({}))) as GeminiResponse;

  if (!response.ok) {
    throw new Error(
      payload.error?.message || `Gemini API error (${response.status})`
    );
  }

  const candidateParts = payload.candidates?.[0]?.content?.parts ?? [];
  for (const part of candidateParts) {
    const inline = part.inlineData ?? part.inline_data;
    if (inline?.data) {
      const mime =
        ("mimeType" in inline ? inline.mimeType : undefined) ??
        ("mime_type" in inline ? inline.mime_type : undefined) ??
        "image/png";
      return {
        jobId: `gem_${crypto.randomUUID().slice(0, 12)}`,
        outputUrl: `data:${mime};base64,${inline.data}`,
      };
    }
  }

  throw new Error(
    "Gemini did not return a try-on image. Please try a clearer front-facing photo."
  );
}

export async function runGeminiTryOn(params: {
  buyerPhotoBuffer: Buffer;
  buyerPhotoMime: string;
  garmentPublicImagePath: string;
  category: GarmentCategory;
  customPrompt?: string;
}): Promise<{ jobId: string; outputUrl: string }> {
  const garmentImage = await readPublicImageBase64(
    params.garmentPublicImagePath
  );
  const buyerBase64 = params.buyerPhotoBuffer.toString("base64");

  const categoryInstruction =
    params.category === "bottoms"
      ? "Replace the person's lower-body clothing with the garment shown in the second image."
      : params.category === "one-pieces"
        ? "Dress the person in the full outfit / one-piece garment shown in the second image."
        : "Replace the person's upper-body top with the garment shown in the second image.";

  const customNote = params.customPrompt?.trim()
    ? ` Also apply these customisation instructions: ${params.customPrompt.trim()}.`
    : "";

  const prompt =
    `Virtual apparel try-on: Image 1 is the person/model. Image 2 is the apparel product. ` +
    `${categoryInstruction} Preserve the person's face, body, pose, skin tone, hair, and background accurately. ` +
    `Ensure realistic fabric drape, natural folds, accurate print/logo placement, and studio lighting.${customNote}`;

  return callGeminiImageModel([
    { text: prompt },
    {
      inline_data: {
        mime_type: params.buyerPhotoMime,
        data: buyerBase64,
      },
    },
    {
      inline_data: {
        mime_type: garmentImage.mimeType,
        data: garmentImage.data,
      },
    },
  ]);
}

export async function runGeminiEdit(params: {
  imageUrl: string;
  prompt: string;
}): Promise<{ jobId: string; outputUrl: string }> {
  const image = parseDataUri(params.imageUrl);
  const prompt =
    `Edit the garment worn by the person in this image according to the following instruction while preserving the person's face, pose, body, and background: ${params.prompt.trim()}`;

  return callGeminiImageModel([
    { text: prompt },
    {
      inline_data: {
        mime_type: image.mimeType,
        data: image.data,
      },
    },
  ]);
}
