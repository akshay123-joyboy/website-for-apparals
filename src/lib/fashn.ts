import fs from "node:fs/promises";
import path from "node:path";
import { getServerEnv } from "@/lib/env";
import type { GarmentCategory, TryOnJobStatus } from "@/types/apparel";

interface FashnRunResponse {
  id?: string;
  error?: string | { message?: string };
}

interface FashnStatusResponse {
  id: string;
  status: string;
  output?: string[] | string;
  error?: { name?: string; message?: string } | string | null;
}

export function isFashnConfigured(): boolean {
  return Boolean(getServerEnv().FASHN_API_KEY.trim());
}

/**
 * Reads a garment image from /public and encodes it as a Base64 data URI.
 * This ensures FASHN AI always receives the image even in localhost or protected preview environments.
 */
async function readPublicImageAsDataUri(imagePath: string): Promise<string> {
  const sanitized = imagePath.replace(/^\/+/, "");
  const fullPath = path.resolve(process.cwd(), "public", sanitized);
  const publicRoot = path.resolve(process.cwd(), "public");

  if (!fullPath.startsWith(publicRoot)) {
    throw new Error("Invalid garment image path.");
  }

  const fileBuffer = await fs.readFile(fullPath);
  const ext = path.extname(fullPath).toLowerCase();
  const mime =
    ext === ".jpg" || ext === ".jpeg"
      ? "image/jpeg"
      : ext === ".webp"
        ? "image/webp"
        : "image/png";

  return `data:${mime};base64,${fileBuffer.toString("base64")}`;
}

async function submitFashnRun(
  modelName: "tryon-v1.6" | "tryon-max" | "edit",
  inputs: Record<string, string>
): Promise<{ jobId: string }> {
  const env = getServerEnv();
  const apiKey = env.FASHN_API_KEY.trim();

  if (!apiKey) {
    throw new Error(
      "FASHN_API_KEY is not configured. Add it to .env.local to enable live AI Try-On."
    );
  }

  const response = await fetch(`${env.FASHN_API_BASE_URL}/run`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model_name: modelName,
      inputs,
    }),
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => ({}))) as FashnRunResponse;

  if (!response.ok || !payload.id) {
    const errMsg =
      typeof payload.error === "string"
        ? payload.error
        : payload.error?.message || `FASHN API error (${response.status})`;
    throw new Error(errMsg);
  }

  return { jobId: payload.id };
}

export async function startFashnTryOn(params: {
  buyerPhotoBuffer: Buffer;
  buyerPhotoMime: string;
  garmentPublicImagePath: string;
  category: GarmentCategory;
  customPrompt?: string;
}): Promise<{ jobId: string }> {
  const modelImageDataUri = `data:${params.buyerPhotoMime};base64,${params.buyerPhotoBuffer.toString("base64")}`;
  const garmentImageDataUri = await readPublicImageAsDataUri(
    params.garmentPublicImagePath
  );

  const trimmedPrompt = params.customPrompt?.trim();
  if (trimmedPrompt) {
    return submitFashnRun("tryon-max", {
      model_image: modelImageDataUri,
      product_image: garmentImageDataUri,
      prompt: trimmedPrompt,
    });
  }

  return submitFashnRun("tryon-v1.6", {
    model_image: modelImageDataUri,
    garment_image: garmentImageDataUri,
    category: params.category,
    mode: "balanced",
  });
}

export async function startFashnEdit(params: {
  imageUrl: string;
  prompt: string;
}): Promise<{ jobId: string }> {
  return submitFashnRun("edit", {
    image: params.imageUrl,
    prompt: params.prompt.trim(),
  });
}

function normalizeStatus(raw: string): TryOnJobStatus {
  switch (raw) {
    case "starting":
    case "in_queue":
    case "processing":
    case "completed":
    case "failed":
      return raw;
    default:
      return "processing";
  }
}

export async function getFashnTryOnStatus(jobId: string): Promise<{
  jobId: string;
  status: TryOnJobStatus;
  outputUrls: string[];
  errorMessage?: string;
}> {
  const env = getServerEnv();
  const apiKey = env.FASHN_API_KEY.trim();

  if (!apiKey) {
    throw new Error("FASHN_API_KEY is not configured.");
  }

  const response = await fetch(
    `${env.FASHN_API_BASE_URL}/status/${encodeURIComponent(jobId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      cache: "no-store",
    }
  );

  const payload = (await response
    .json()
    .catch(() => ({}))) as FashnStatusResponse;

  if (!response.ok) {
    throw new Error(`Unable to fetch FASHN job status (${response.status}).`);
  }

  const outputUrls = Array.isArray(payload.output)
    ? payload.output
    : typeof payload.output === "string"
      ? [payload.output]
      : [];

  let errorMessage: string | undefined;
  if (payload.error) {
    errorMessage =
      typeof payload.error === "string"
        ? payload.error
        : payload.error.message || payload.error.name || "Try-on job failed.";
  }

  return {
    jobId: payload.id || jobId,
    status: normalizeStatus(payload.status),
    outputUrls,
    errorMessage,
  };
}
