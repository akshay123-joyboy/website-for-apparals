import { Resend } from "resend";
import { SITE_CONFIG } from "@/data/site";
import { getServerEnv } from "@/lib/env";
import type { RfqFormInput } from "@/lib/validators";

export interface RfqAttachment {
  filename: string;
  content: Buffer;
}

export function generateRfqReferenceId(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RFQ-${datePart}-${randPart}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendRfqEmails(params: {
  referenceId: string;
  data: RfqFormInput;
  attachment?: RfqAttachment;
}): Promise<{ delivered: boolean; mode: "resend" | "dev-preview" }> {
  const env = getServerEnv();
  const apiKey = env.RESEND_API_KEY.trim();

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Email service is not configured (missing RESEND_API_KEY)."
      );
    }
    // In local dev without RESEND_API_KEY, log payload so UI flow can still be verified.
    console.info("[RFQ DEV PREVIEW]", {
      referenceId: params.referenceId,
      company: params.data.companyName,
      email: params.data.email,
      garmentSlug: params.data.garmentSlug,
      quantity: params.data.estimatedQuantity,
      hasAttachment: Boolean(params.attachment),
    });
    return { delivered: false, mode: "dev-preview" };
  }

  const resend = new Resend(apiKey);
  const { data, referenceId, attachment } = params;

  const factoryHtml = `
    <div style="font-family: sans-serif; color: #151514; max-width: 640px;">
      <h2 style="margin-bottom: 4px;">New B2B RFQ: ${escapeHtml(referenceId)}</h2>
      <p style="color: #57534E; margin-top: 0;">Received via ${escapeHtml(SITE_CONFIG.brandName)} Export Portal</p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
        <tr><td style="padding: 6px 0; font-weight: 600;">Brand / Company</td><td>${escapeHtml(data.companyName)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Buyer Name</td><td>${escapeHtml(data.contactName)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Email</td><td>${escapeHtml(data.email)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">WhatsApp</td><td>${escapeHtml(data.whatsapp || "Not provided")}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Export Market</td><td>${escapeHtml(data.destinationCountry)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Tier</td><td>${escapeHtml(data.serviceTier)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Base Garment</td><td>${escapeHtml(data.garmentSlug || "Custom / Not specified")}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Fabric Choice</td><td>${escapeHtml(data.fabricSlug || "To be recommended")}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Quantity</td><td>${data.estimatedQuantity} units</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Incoterm</td><td>${escapeHtml(data.incoterm)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Size Breakdown</td><td>${escapeHtml(data.sizeBreakdown || "Standard grading")}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">AI Try-On Job ID</td><td>${escapeHtml(data.tryOnJobId || "None")}</td></tr>
      </table>
      <h3>Measurements / Spec Notes</h3>
      <p style="white-space: pre-wrap; background: #F7F5F0; padding: 12px; border-radius: 6px;">${escapeHtml(
        data.measurementsSummary || "None provided"
      )}</p>
      <h3>Project Brief</h3>
      <p style="white-space: pre-wrap; background: #F7F5F0; padding: 12px; border-radius: 6px;">${escapeHtml(
        data.notes
      )}</p>
    </div>
  `;

  const factoryRes = await resend.emails.send({
    from: env.RFQ_FROM_EMAIL,
    to: env.RFQ_TO_EMAIL,
    replyTo: data.email,
    subject: `[${referenceId}] ${data.companyName} — ${data.estimatedQuantity} units (${data.destinationCountry})`,
    html: factoryHtml,
    attachments: attachment
      ? [
          {
            filename: attachment.filename,
            content: attachment.content,
          },
        ]
      : undefined,
  });

  if (factoryRes.error) {
    console.error("[Resend RFQ Error]", factoryRes.error);
    const errMsg = factoryRes.error.message || "Failed to send RFQ email.";
    if (/testing emails|verify a domain/i.test(errMsg)) {
      throw new Error(
        "Email delivery is restricted to your Resend account email until a domain is verified in Resend (and RFQ_FROM_EMAIL is updated)."
      );
    }
    throw new Error(errMsg);
  }

  // Send buyer confirmation (non-fatal if Resend domain isn't verified yet)
  const buyerHtml = `
    <div style="font-family: sans-serif; color: #151514; max-width: 600px;">
      <h2>Quote Request Received (${escapeHtml(referenceId)})</h2>
      <p>Hi ${escapeHtml(data.contactName)},</p>
      <p>Thank you for sending your production inquiry to <strong>${escapeHtml(SITE_CONFIG.brandName)}</strong>. Our pattern and costing team is reviewing your specifications for <strong>${data.estimatedQuantity} units</strong> (${escapeHtml(data.destinationCountry)}).</p>
      <p><strong>What happens next:</strong></p>
      <ul>
        <li>We will reply within <strong>24 business hours</strong> with unit pricing, fabric GSM confirmation, and sample lead time.</li>
        <li>Need urgent sizing help? Message us directly on WhatsApp (${escapeHtml(SITE_CONFIG.contact.whatsappDisplay)}) referencing <strong>${escapeHtml(referenceId)}</strong>.</li>
      </ul>
      <p style="color: #57534E; font-size: 13px;">${escapeHtml(SITE_CONFIG.standards.samplePolicy)}</p>
    </div>
  `;

  try {
    const buyerRes = await resend.emails.send({
      from: env.RFQ_FROM_EMAIL,
      to: data.email,
      subject: `${SITE_CONFIG.brandName}: RFQ Received (${referenceId}) — 24h Quote SLA`,
      html: buyerHtml,
    });
    if (buyerRes.error) {
      console.warn(
        "[Resend Buyer Confirmation Warning]",
        buyerRes.error.message
      );
    }
  } catch (err) {
    console.warn("[Resend Buyer Confirmation Warning]", err);
  }

  return { delivered: true, mode: "resend" };
}
