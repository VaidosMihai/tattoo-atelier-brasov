import { execSync } from "node:child_process";

function run(command) {
  console.log(`\n> ${command}`);
  execSync(command, { stdio: "inherit" });
}

function runDbSyncStep(command) {
  console.log(`\n> ${command}`);
  try {
    const out = execSync(command, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    if (out) process.stdout.write(out);
    return true;
  } catch (err) {
    const stdout = err && err.stdout ? String(err.stdout) : "";
    const stderr = err && err.stderr ? String(err.stderr) : "";
    const combined = `${stdout}\n${stderr}\n${err?.message || ""}`;
    if (stdout) process.stdout.write(stdout);
    if (stderr) process.stderr.write(stderr);

    if (/too many connections|P2037|connection slots are reserved/i.test(combined)) {
      console.warn(
        "\n[Vercel Build Warning] Database connection pool temporarily saturated during build; continuing to next build so the updated pooled runtime can deploy.\n"
      );
      return false;
    }

    throw err;
  }
}

const isVercel = process.env.VERCEL === "1";
const dbUrl = (process.env.DATABASE_URL || "").trim();
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

if (isVercel && !isPostgres) {
  console.error(
    [
      "\n[Vercel Build Error] DATABASE_URL trebuie să fie o bază de date PostgreSQL (ex: Neon, Supabase sau Vercel Postgres).",
      "SQLite (file:./dev.db) nu este suportat pe Vercel Serverless.",
      "Configurează DATABASE_URL=postgresql://... în Vercel -> Project Settings -> Environment Variables.\n",
    ].join("\n")
  );
  process.exit(1);
}

if (isPostgres) {
  run("npx prisma generate --schema=prisma/schema.postgres.prisma");
  if (process.env.SKIP_DB_SYNC !== "true") {
    const pushed = runDbSyncStep(
      "npx prisma db push --schema=prisma/schema.postgres.prisma --skip-generate"
    );
    if (pushed) {
      runDbSyncStep("npx tsx prisma/seed.ts");
    }
  }
} else {
  run("npx prisma generate --schema=prisma/schema.prisma");
}

run("npx next build");
