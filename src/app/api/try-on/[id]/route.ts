import { NextResponse } from "next/server";
import { getFashnTryOnStatus, isFashnConfigured } from "@/lib/fashn";
import { checkStatusPollLimit, extractClientIp } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!isFashnConfigured()) {
      return NextResponse.json(
        { error: "AI Try-On service is not configured." },
        { status: 503 }
      );
    }

    const clientIp = extractClientIp(request);
    const allowed = await checkStatusPollLimit(clientIp);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many status checks. Please wait a few seconds." },
        { status: 429 }
      );
    }

    const { id } = await context.params;
    const trimmedId = id.trim();
    if (!trimmedId || trimmedId.length > 128 || !/^[a-zA-Z0-9_-]+$/.test(trimmedId)) {
      return NextResponse.json({ error: "Invalid job ID." }, { status: 400 });
    }

    const status = await getFashnTryOnStatus(trimmedId);
    return NextResponse.json(status, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to poll Try-On status.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
