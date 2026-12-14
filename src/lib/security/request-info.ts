import "server-only";
import { headers } from "next/headers";

/**
 * The visitor's IP address and browser, for rate limiting and the sessions list.
 * On Vercel, `x-forwarded-for` is set by Vercel's own proxy, so it can be trusted.
 * Anywhere else, only trust it behind a proxy you control.
 */
export async function getRequestInfo() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return {
    ip: forwarded || h.get("x-real-ip") || "unknown",
    userAgent: h.get("user-agent")?.slice(0, 255) ?? null,
  };
}
