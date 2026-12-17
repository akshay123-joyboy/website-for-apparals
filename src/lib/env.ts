import { z } from "zod";

const serverEnvSchema = z.object({
  GEMINI_API_KEY: z.string().optional().default(""),
  GEMINI_TRYON_MODEL: z
    .string()
    .optional()
    .default("gemini-2.5-flash-image"),
  FASHN_API_KEY: z.string().optional().default(""),
  FASHN_API_BASE_URL: z
    .string()
    .url()
    .optional()
    .default("https://api.fashn.ai/v1"),
  RESEND_API_KEY: z.string().optional().default(""),
  RFQ_TO_EMAIL: z
    .string()
    .email()
    .optional()
    .default("murali@dignityapparel.in"),
  RFQ_FROM_EMAIL: z
    .string()
    .min(3)
    .optional()
    .default("Dignity <onboarding@resend.dev>"),
  TRYON_MAX_PER_IP: z.coerce.number().int().positive().optional().default(3),
  TRYON_WINDOW_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .default(86400),
  TRYON_DAILY_GLOBAL_CAP: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .default(150),
  UPSTASH_REDIS_REST_URL: z.string().optional().default(""),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional().default(""),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse(process.env);
}

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}
