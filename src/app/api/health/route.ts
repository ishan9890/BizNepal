import { prisma } from "@/lib/db/prisma";

/**
 * GET /api/health
 * A tiny endpoint that proves the whole chain works:
 * browser -> Next.js route handler -> Prisma -> PostgreSQL -> back again.
 */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", database: "connected" });
  } catch (error) {
    // Log the real reason on the server, but never send it to the browser:
    // error messages can leak hostnames, usernames or SQL.
    console.error("[health] database check failed", error);
    return Response.json({ status: "error", database: "unreachable" }, { status: 503 });
  }
}
