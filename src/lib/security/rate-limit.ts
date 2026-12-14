import "server-only";
import { prisma } from "@/lib/db/prisma";

export class RateLimitError extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super("Too many attempts. Please wait and try again.");
    this.name = "RateLimitError";
  }
}

/**
 * Fixed-window rate limiting stored in PostgreSQL.
 *
 * One SQL statement does everything atomically: create the counter, reset it if
 * its window has ended, or add 1. "Atomically" means two requests arriving at the
 * same moment can't both read "4" and both write "5".
 *
 * @param key      what we're counting, e.g. "login:email:sita@biznepal.test"
 * @param limit    attempts allowed per window
 * @param windowSeconds length of the window
 */
export async function enforceRateLimit(key: string, limit: number, windowSeconds: number) {
  if (process.env.RATE_LIMITS_DISABLED === "true" && process.env.NODE_ENV !== "production") return;

  const rows = await prisma.$queryRaw<{ count: number; resetAt: Date }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, now() + make_interval(secs => ${windowSeconds}))
    ON CONFLICT ("key") DO UPDATE SET
      "count"   = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= now()
                       THEN now() + make_interval(secs => ${windowSeconds})
                       ELSE "RateLimit"."resetAt" END
    RETURNING "count", "resetAt"`;

  const { count, resetAt } = rows[0];
  if (count > limit) {
    throw new RateLimitError(Math.max(1, Math.ceil((resetAt.getTime() - Date.now()) / 1000)));
  }
}

/** Clears a counter, e.g. the per-email login counter after a successful login. */
export async function resetRateLimit(key: string) {
  await prisma.rateLimit.deleteMany({ where: { key } });
}
