import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * One shared database client for the whole server.
 *
 * In development, Next.js reloads files every time you save. Without the
 * globalThis trick below, each reload would open a NEW pool of database
 * connections and you would soon run out. We park the client on globalThis
 * so reloads reuse it.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  }
  // Prisma 7 talks to Postgres through a "driver adapter" (here: the `pg` library).
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
