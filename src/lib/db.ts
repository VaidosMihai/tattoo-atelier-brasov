import { PrismaClient } from "@prisma/client";

type DbEnv = Record<string, string | undefined>;

function isStandardPostgresUrl(value: string): boolean {
  return (
    value.startsWith("postgresql://") || value.startsWith("postgres://")
  );
}

export function resolveRuntimeDatabaseUrl(
  env: DbEnv = process.env
): string | undefined {
  const candidates = [
    env.DATABASE_URL_POOLED,
    env.POSTGRES_URL,
    env.DATABASE_URL,
  ];

  let selected = candidates
    .map((candidate) => (candidate ?? "").trim())
    .find((candidate) => candidate.length > 0 && isStandardPostgresUrl(candidate));

  if (!selected) {
    const fallback = (env.DATABASE_URL ?? "").trim();
    return fallback.length > 0 ? fallback : undefined;
  }

  if (env.VERCEL === "1") {
    try {
      const parsed = new URL(selected);
      if (!parsed.searchParams.has("connection_limit")) {
        parsed.searchParams.set("connection_limit", "1");
      }
      if (!parsed.searchParams.has("pool_timeout")) {
        parsed.searchParams.set("pool_timeout", "20");
      }
      selected = parsed.toString();
    } catch {
      return selected;
    }
  }

  return selected;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const runtimeDatabaseUrl = resolveRuntimeDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(runtimeDatabaseUrl
      ? { datasources: { db: { url: runtimeDatabaseUrl } } }
      : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;
