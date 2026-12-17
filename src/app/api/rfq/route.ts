import { NextResponse } from "next/server";
import { generateRfqReferenceId, sendRfqEmails } from "@/lib/mailer";
import { extractClientIp, checkStatusPollLimit } from "@/lib/rateLimit";
import { rfqFormSchema, validateTechPackFile } from "@/lib/validators";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const clientIp = extractClientIp(request);
    const withinLimit = await checkStatusPollLimit(`rfq:${clientIp}`);
    if (!withinLimit) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a minute and retry." },
        { status: 429 }
      );
    }

    const formData = await request.formData();

    const parsed = rfqFormSchema.safeParse({
      companyName: formData.get("companyName"),
      contactName: formData.get("contactName"),
      email: formData.get("email"),
      whatsapp: formData.get("whatsapp"),
      destinationCountry: formData.get("destinationCountry"),
      serviceTier: formData.get("serviceTier"),
      garmentSlug: formData.get("garmentSlug"),
      fabricSlug: formData.get("fabricSlug"),
      estimatedQuantity: formData.get("estimatedQuantity"),
      incoterm: formData.get("incoterm"),
      sizeBreakdown: formData.get("sizeBreakdown"),
      measurementsSummary: formData.get("measurementsSummary"),
      notes: formData.get("notes"),
      tryOnJobId: formData.get("tryOnJobId"),
      website: formData.get("website"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check your RFQ form fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Silent honeypot check for automated spambots
    if (parsed.data.website.trim().length > 0) {
      return NextResponse.json(
        {
          referenceId: generateRfqReferenceId(),
          submittedAtIso: new Date().toISOString(),
          message: "Quote request received.",
        },
        { status: 200 }
      );
    }

    const techPack = formData.get("techPack");
    let attachment: { filename: string; content: Buffer } | undefined;

    if (techPack instanceof File && techPack.size > 0) {
      const buffer = Buffer.from(await techPack.arrayBuffer());
      const check = validateTechPackFile(techPack.name, buffer);
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      attachment = {
        filename: techPack.name.replace(/[^a-zA-Z0-9._-]/g, "_"),
        content: buffer,
      };
    }

    const referenceId = generateRfqReferenceId();
    const mailResult = await sendRfqEmails({
      referenceId,
      data: parsed.data,
      attachment,
    });

    return NextResponse.json(
      {
        referenceId,
        submittedAtIso: new Date().toISOString(),
        message:
          mailResult.mode === "dev-preview"
            ? "RFQ validated in dev preview mode (set RESEND_API_KEY in .env.local to send live emails)."
            : "Your RFQ has been sent to our export costing team. Expect a detailed quote within 24 hours.",
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to submit RFQ.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
