import path from "path";
import { PrismaClient } from "@/app/generated/prisma/client";

// Prisma v6's TypeScript client resolves relative SQLite paths from its own __dirname
// (app/generated/prisma/) rather than process.cwd(). Force an absolute path so both
// the CLI (prisma db push) and the runtime always hit the same file.
if (process.env.DATABASE_URL?.startsWith("file:./")) {
  const relativePart = process.env.DATABASE_URL.slice("file:".length);
  process.env.DATABASE_URL = `file:${path.resolve(process.cwd(), relativePart)}`;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
