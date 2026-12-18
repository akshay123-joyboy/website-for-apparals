import { NextResponse } from "next/server";
import { getGarmentByIdOrSlug } from "@/lib/catalog";
import {
  GeminiApiError,
  isGeminiConfigured,
  runGeminiTryOn,
} from "@/lib/gemini";
import {
  consumeTryOnQuota,
  extractClientIp,
  refundTryOnQuota,
} from "@/lib/rateLimit";
import {
  ALLOWED_TRYON_MIME_TYPES,
  MAX_TRYON_IMAGE_BYTES,
  tryOnMetaSchema,
  validateImageMagicBytes,
} from "@/lib/validators";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  let clientIp = "";
  let quotaConsumed = false;

  try {
    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "AI Virtual Fit Studio is not configured yet (missing GEMINI_API_KEY). Add GEMINI_API_KEY in Vercel Environment Variables or .env.local.",
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("photo");
    const garmentIdRaw = String(formData.get("garmentId") ?? "");
    const consentRaw = String(formData.get("consent") ?? "");
    const customPromptRaw = String(formData.get("customPrompt") ?? "");

    const metaParsed = tryOnMetaSchema.safeParse({
      garmentId: garmentIdRaw,
      consent: consentRaw,
      customPrompt: customPromptRaw,
    });

    if (!metaParsed.success) {
      return NextResponse.json(
        { error: metaParsed.error.issues[0]?.message || "Invalid studio input." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a model or buyer photo (JPG, PNG, or WebP)." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TRYON_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported photo format. Use JPG, PNG, or WebP." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_TRYON_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Photo must be under 4 MB." },
        { status: 400 }
      );
    }

    const photoBuffer = Buffer.from(await file.arrayBuffer());
    if (!validateImageMagicBytes(photoBuffer, file.type)) {
      return NextResponse.json(
        { error: "Uploaded file contents do not match a valid image." },
        { status: 400 }
      );
    }

    const garment = await getGarmentByIdOrSlug(metaParsed.data.garmentId);
    if (!garment) {
      return NextResponse.json(
        { error: "Selected base garment not found." },
        { status: 404 }
      );
    }
    if (!garment.imagePath) {
      return NextResponse.json(
        {
          error:
            "This product does not have a photo yet. Upload a product photo in /manage first.",
        },
        { status: 400 }
      );
    }

    // Consume rate-limit quota only after validating input
    clientIp = extractClientIp(request);
    const quota = await consumeTryOnQuota(clientIp);
    if (!quota.allowed) {
      const message =
        quota.reason === "global_daily_cap"
          ? "Daily studio preview capacity reached. Request a physical fit sample via RFQ for exact garment evaluation."
          : `Preview credit limit reached for this session. Resets at ${new Date(quota.resetAtIso).toUTCString()}.`;
      return NextResponse.json(
        { error: message, resetAtIso: quota.resetAtIso },
        { status: 429 }
      );
    }
    quotaConsumed = true;

    const { jobId, outputUrl } = await runGeminiTryOn({
      buyerPhotoBuffer: photoBuffer,
      buyerPhotoMime: file.type,
      garmentPublicImagePath: garment.imagePath,
      category: garment.category,
      customPrompt: metaParsed.data.customPrompt,
    });

    return NextResponse.json(
      {
        jobId,
        outputUrl,
        remainingRuns: quota.remaining,
        resetAtIso: quota.resetAtIso,
      },
      { status: 200 }
    );
  } catch (error) {
    if (quotaConsumed && clientIp) {
      await refundTryOnQuota(clientIp).catch(() => {});
    }
    if (error instanceof GeminiApiError) {
      return NextResponse.json(
        { error: error.userMessage, code: error.code },
        { status: error.statusCode }
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to start AI Try-On.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
