import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getServerEnv } from "@/lib/env";
import type { GarmentCategory } from "@/types/apparel";

export type GeminiErrorCode =
  | "MISSING_KEY"
  | "BILLING_REQUIRED"
  | "RATE_LIMITED"
  | "AUTH_ERROR"
  | "SAFETY_BLOCKED"
  | "TIMEOUT"
  | "UPSTREAM_ERROR";

export class GeminiApiError extends Error {
  statusCode: number;
  code: GeminiErrorCode;
  userMessage: string;

  constructor(params: {
    statusCode: number;
    code: GeminiErrorCode;
    userMessage: string;
    message?: string;
  }) {
    super(params.message ?? params.userMessage);
    this.name = "GeminiApiError";
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.userMessage = params.userMessage;
  }
}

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
    finishReason?: string;
  }>;
  promptFeedback?: {
    blockReason?: string;
  };
  error?: {
    message?: string;
    code?: number;
    status?: string;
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

const SAFETY_FINISH_REASONS = new Set([
  "SAFETY",
  "IMAGE_SAFETY",
  "PROHIBITED_CONTENT",
  "BLOCKLIST",
  "RECITATION",
]);

async function callGeminiImageModel(
  parts: Array<
    | { text: string }
    | { inline_data: { mime_type: string; data: string } }
  >
): Promise<{ jobId: string; outputUrl: string }> {
  const env = getServerEnv();
  const apiKey = env.GEMINI_API_KEY.trim();

  if (!apiKey) {
    throw new GeminiApiError({
      statusCode: 503,
      code: "MISSING_KEY",
      userMessage:
        "AI Virtual Fit Studio is not configured yet (missing GEMINI_API_KEY).",
    });
  }

  const model = env.GEMINI_TRYON_MODEL.trim() || "gemini-2.5-flash-image";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseModalities: ["IMAGE"],
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(55_000),
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      throw new GeminiApiError({
        statusCode: 504,
        code: "TIMEOUT",
        userMessage:
          "AI Virtual Fit Studio timed out while generating the preview. Please retry.",
      });
    }
    throw error;
  }

  const payload = (await response.json().catch(() => ({}))) as GeminiResponse;

  if (!response.ok) {
    const rawMessage =
      payload.error?.message || `Gemini API error (${response.status})`;
    console.error("[Gemini API Error]", {
      status: response.status,
      model,
      message: rawMessage,
    });

    if (response.status === 429) {
      if (/limit:\s*0|free_tier/i.test(rawMessage)) {
        throw new GeminiApiError({
          statusCode: 503,
          code: "BILLING_REQUIRED",
          userMessage:
            "AI Virtual Fit Studio is temporarily unavailable because Gemini image generation billing/quota is not active on the server API key.",
          message: rawMessage,
        });
      }
      throw new GeminiApiError({
        statusCode: 429,
        code: "RATE_LIMITED",
        userMessage:
          "AI Virtual Fit Studio is currently busy. Please wait a moment and try again.",
        message: rawMessage,
      });
    }

    if (
      response.status === 401 ||
      response.status === 403 ||
      (response.status === 400 && /api.?key|invalid/i.test(rawMessage))
    ) {
      throw new GeminiApiError({
        statusCode: 503,
        code: "AUTH_ERROR",
        userMessage:
          "AI Virtual Fit Studio is temporarily unavailable due to an API key configuration issue.",
        message: rawMessage,
      });
    }

    throw new GeminiApiError({
      statusCode: 502,
      code: "UPSTREAM_ERROR",
      userMessage:
        "AI Virtual Fit Studio could not generate a preview right now. Please try again.",
      message: rawMessage,
    });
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

  const blockReason = payload.promptFeedback?.blockReason;
  const finishReason = payload.candidates?.[0]?.finishReason;
  if (blockReason || (finishReason && SAFETY_FINISH_REASONS.has(finishReason))) {
    throw new GeminiApiError({
      statusCode: 422,
      code: "SAFETY_BLOCKED",
      userMessage:
        "This photo could not be processed by the AI safety filter. Please try a clearer, well-lit front-facing photo.",
    });
  }

  throw new GeminiApiError({
    statusCode: 502,
    code: "UPSTREAM_ERROR",
    userMessage:
      "Gemini did not return a try-on image. Please try a clearer front-facing photo.",
  });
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
