import { NextResponse } from "next/server";
import {
  GeminiApiError,
  isGeminiConfigured,
  runGeminiEdit,
} from "@/lib/gemini";
import {
  consumeTryOnQuota,
  extractClientIp,
  refundTryOnQuota,
} from "@/lib/rateLimit";
import { tryOnEditSchema } from "@/lib/validators";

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
            "AI Virtual Fit Studio is not configured yet (missing GEMINI_API_KEY).",
        },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = tryOnEditSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid customisation prompt.",
        },
        { status: 400 }
      );
    }

    clientIp = extractClientIp(request);
    const quota = await consumeTryOnQuota(clientIp);
    if (!quota.allowed) {
      const message =
        quota.reason === "global_daily_cap"
          ? "Daily studio preview capacity reached. Request a physical fit sample via RFQ for custom revisions."
          : `Preview credit limit reached for this session. Resets at ${new Date(quota.resetAtIso).toUTCString()}.`;
      return NextResponse.json(
        { error: message, resetAtIso: quota.resetAtIso },
        { status: 429 }
      );
    }
    quotaConsumed = true;

    const { jobId, outputUrl } = await runGeminiEdit({
      imageUrl: parsed.data.imageUrl,
      prompt: parsed.data.prompt,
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
      error instanceof Error
        ? error.message
        : "Failed to apply AI garment customisation.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
