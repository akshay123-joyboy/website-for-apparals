import { getServerEnv } from "@/lib/env";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtIso: string;
  reason?: "ip_limit" | "global_daily_cap";
}

interface MemoryBucket {
  count: number;
  expiresAtMs: number;
}

// Local development / single-instance fallback store
const memoryBuckets = new Map<string, MemoryBucket>();

function pruneMemoryBuckets(now: number): void {
  if (memoryBuckets.size < 500) return;
  for (const [key, bucket] of memoryBuckets.entries()) {
    if (bucket.expiresAtMs <= now) {
      memoryBuckets.delete(key);
    }
  }
}

async function incrementUpstashCounter(
  key: string,
  windowSeconds: number
): Promise<{ count: number; ttlSeconds: number } | null> {
  const env = getServerEnv();
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }

  const baseUrl = env.UPSTASH_REDIS_REST_URL.replace(/\/+$/, "");
  const headers = {
    Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
    "Content-Type": "application/json",
  };

  try {
    const pipelineRes = await fetch(`${baseUrl}/pipeline`, {
      method: "POST",
      headers,
      body: JSON.stringify([
        ["INCR", key],
        ["TTL", key],
      ]),
      cache: "no-store",
    });

    if (!pipelineRes.ok) return null;
    const data = (await pipelineRes.json()) as Array<{ result: number }>;
    const count = Number(data[0]?.result ?? 1);
    let ttlSeconds = Number(data[1]?.result ?? -1);

    if (ttlSeconds < 0) {
      await fetch(`${baseUrl}/expire/${encodeURIComponent(key)}/${windowSeconds}`, {
        method: "POST",
        headers,
        cache: "no-store",
      });
      ttlSeconds = windowSeconds;
    }

    return { count, ttlSeconds };
  } catch {
    return null;
  }
}

async function decrementUpstashCounter(key: string): Promise<boolean> {
  const env = getServerEnv();
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
    return false;
  }

  const baseUrl = env.UPSTASH_REDIS_REST_URL.replace(/\/+$/, "");
  const headers = {
    Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
    "Content-Type": "application/json",
  };

  try {
    const decrRes = await fetch(
      `${baseUrl}/decr/${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers,
        cache: "no-store",
      }
    );
    if (!decrRes.ok) return false;
    const data = (await decrRes.json()) as { result?: number };
    if (typeof data.result === "number" && data.result < 0) {
      await fetch(`${baseUrl}/set/${encodeURIComponent(key)}/0/KEEPTTL`, {
        method: "POST",
        headers,
        cache: "no-store",
      }).catch(() => {});
    }
    return true;
  } catch {
    return false;
  }
}

function decrementMemoryCounter(key: string): void {
  const existing = memoryBuckets.get(key);
  if (existing && existing.count > 0) {
    existing.count -= 1;
  }
}

function incrementMemoryCounter(
  key: string,
  windowSeconds: number
): { count: number; resetAtMs: number } {
  const now = Date.now();
  pruneMemoryBuckets(now);

  const existing = memoryBuckets.get(key);
  if (!existing || existing.expiresAtMs <= now) {
    const expiresAtMs = now + windowSeconds * 1000;
    memoryBuckets.set(key, { count: 1, expiresAtMs });
    return { count: 1, resetAtMs: expiresAtMs };
  }

  existing.count += 1;
  return { count: existing.count, resetAtMs: existing.expiresAtMs };
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

/**
 * Enforces both per-IP Try-On credits and a global daily circuit breaker
 * so automated bots cannot drain Gemini API credits across rotating IPs.
 */
export async function consumeTryOnQuota(
  clientIp: string
): Promise<RateLimitResult> {
  const env = getServerEnv();
  const maxPerIp = env.TRYON_MAX_PER_IP;
  const windowSeconds = env.TRYON_WINDOW_SECONDS;
  const globalDailyCap = env.TRYON_DAILY_GLOBAL_CAP;

  const todayKey = new Date().toISOString().slice(0, 10);
  const ipKey = `tryon:ip:${clientIp}`;
  const globalKey = `tryon:global:${todayKey}`;

  // 1. Check global daily circuit breaker
  const globalUpstash = await incrementUpstashCounter(globalKey, 86400);
  const globalCount = globalUpstash
    ? globalUpstash.count
    : incrementMemoryCounter(globalKey, 86400).count;

  if (globalCount > globalDailyCap) {
    const tomorrow = new Date();
    tomorrow.setUTCHours(24, 0, 0, 0);
    return {
      allowed: false,
      remaining: 0,
      resetAtIso: tomorrow.toISOString(),
      reason: "global_daily_cap",
    };
  }

  // 2. Check per-IP limit
  const ipUpstash = await incrementUpstashCounter(ipKey, windowSeconds);
  if (ipUpstash) {
    const resetAtIso = new Date(
      Date.now() + ipUpstash.ttlSeconds * 1000
    ).toISOString();
    const remaining = Math.max(0, maxPerIp - ipUpstash.count);
    return {
      allowed: ipUpstash.count <= maxPerIp,
      remaining,
      resetAtIso,
      reason: ipUpstash.count <= maxPerIp ? undefined : "ip_limit",
    };
  }

  const mem = incrementMemoryCounter(ipKey, windowSeconds);
  const remaining = Math.max(0, maxPerIp - mem.count);
  return {
    allowed: mem.count <= maxPerIp,
    remaining,
    resetAtIso: new Date(mem.resetAtMs).toISOString(),
    reason: mem.count <= maxPerIp ? undefined : "ip_limit",
  };
}

/**
 * Refunds one try-on quota unit if the upstream Gemini call fails so
 * customers do not lose credits on server/upstream errors.
 */
export async function refundTryOnQuota(clientIp: string): Promise<void> {
  const todayKey = new Date().toISOString().slice(0, 10);
  const ipKey = `tryon:ip:${clientIp}`;
  const globalKey = `tryon:global:${todayKey}`;

  const [globalOk, ipOk] = await Promise.all([
    decrementUpstashCounter(globalKey),
    decrementUpstashCounter(ipKey),
  ]);

  if (!globalOk) decrementMemoryCounter(globalKey);
  if (!ipOk) decrementMemoryCounter(ipKey);
}

/**
 * Lighter rate limit for GET status polling so UI polling never consumes try-on credits.
 */
export async function checkStatusPollLimit(clientIp: string): Promise<boolean> {
  const key = `tryon:poll:${clientIp}`;
  const upstash = await incrementUpstashCounter(key, 60);
  if (upstash) return upstash.count <= 60;
  return incrementMemoryCounter(key, 60).count <= 60;
}
