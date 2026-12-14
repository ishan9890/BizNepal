/**
 * Only allow redirects to our own pages ("/account"), never to "https://evil.com"
 * or "//evil.com". Without this, a link like /login?next=https://evil.com would
 * send people to a fake site right after they log in (an "open redirect").
 */
export function safeRedirectPath(value: unknown, fallback = "/account"): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }
  return value;
}
