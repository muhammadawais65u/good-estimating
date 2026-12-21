import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/**
 * Hashed client IP for rate limiting. The raw IP is never stored.
 * Netlify sets x-nf-client-connection-ip; x-forwarded-for is the fallback.
 */
export async function clientIpHash() {
  const h = await headers();
  const ip =
    h.get("x-nf-client-connection-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";
  return createHash("sha256")
    .update(ip + (process.env.SESSION_SECRET ?? ""))
    .digest("hex")
    .slice(0, 32);
}
