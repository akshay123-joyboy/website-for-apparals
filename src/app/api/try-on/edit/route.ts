import { NextResponse } from "next/server";
import { isFashnConfigured, startFashnEdit } from "@/lib/fashn";
import { consumeTryOnQuota, extractClientIp } from "@/lib/rateLimit";
import { tryOnEditSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (!isFashnConfigured()) {
      return NextResponse.json(
        {
          error:
            "AI Virtual Fit Studio is not configured yet (missing FASHN_API_KEY in .env.local).",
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

    const clientIp = extractClientIp(request);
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

    const { jobId } = await startFashnEdit({
      imageUrl: parsed.data.imageUrl,
      prompt: parsed.data.prompt,
    });

    return NextResponse.json(
      {
        jobId,
        remainingRuns: quota.remaining,
        resetAtIso: quota.resetAtIso,
      },
      { status: 202 }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to apply AI garment customisation.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
