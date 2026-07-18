import { PrismaClient } from "@prisma/client";

const runtimeDatabaseUrl = process.env.DATABASE_URL || "file:./dev.db";
process.env.DATABASE_URL = runtimeDatabaseUrl;
process.env.DATABASE_AUTH_TOKEN = process.env.DATABASE_AUTH_TOKEN || "";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  (globalForPrisma.prisma = new PrismaClient({
    datasources: {
      db: { url: runtimeDatabaseUrl },
    },
  }));
