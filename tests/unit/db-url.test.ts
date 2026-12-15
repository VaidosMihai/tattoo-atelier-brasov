import { describe, expect, it } from "vitest";
import { resolveRuntimeDatabaseUrl } from "@/lib/db";

describe("resolveRuntimeDatabaseUrl", () => {
  it("keeps local SQLite DATABASE_URL untouched", () => {
    expect(
      resolveRuntimeDatabaseUrl({
        DATABASE_URL: "file:./dev.db",
        VERCEL: undefined,
      })
    ).toBe("file:./dev.db");
  });

  it("prefers DATABASE_URL_POOLED over DATABASE_URL when both are postgresql URLs", () => {
    const result = resolveRuntimeDatabaseUrl({
      DATABASE_URL_POOLED: "postgresql://user:pass@pooled.example.com/db",
      POSTGRES_URL: "postgresql://user:pass@pg.example.com/db",
      DATABASE_URL: "postgresql://user:pass@direct.example.com/db",
      VERCEL: undefined,
    });
    expect(result).toBe("postgresql://user:pass@pooled.example.com/db");
  });

  it("ignores prisma+postgres URLs and falls back to standard postgresql URL", () => {
    const result = resolveRuntimeDatabaseUrl({
      DATABASE_URL_POOLED: "prisma+postgres://accelerate.prisma-data.net/?api_key=abc",
      POSTGRES_URL: "postgresql://user:pass@pg-pool.example.com/db",
      DATABASE_URL: "postgresql://user:pass@direct.example.com/db",
      VERCEL: undefined,
    });
    expect(result).toBe("postgresql://user:pass@pg-pool.example.com/db");
  });

  it("appends connection_limit=1 and pool_timeout=20 on Vercel without overwriting explicit connection_limit", () => {
    const appended = resolveRuntimeDatabaseUrl({
      DATABASE_URL_POOLED: "postgresql://user:pass@pooled.example.com/db?sslmode=require",
      VERCEL: "1",
    });
    const parsedAppended = new URL(appended!);
    expect(parsedAppended.searchParams.get("sslmode")).toBe("require");
    expect(parsedAppended.searchParams.get("connection_limit")).toBe("1");
    expect(parsedAppended.searchParams.get("pool_timeout")).toBe("20");

    const preserved = resolveRuntimeDatabaseUrl({
      DATABASE_URL_POOLED:
        "postgresql://user:pass@pooled.example.com/db?connection_limit=3",
      VERCEL: "1",
    });
    const parsedPreserved = new URL(preserved!);
    expect(parsedPreserved.searchParams.get("connection_limit")).toBe("3");
    expect(parsedPreserved.searchParams.get("pool_timeout")).toBe("20");
  });
});
