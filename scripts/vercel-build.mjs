import { execSync } from "node:child_process";

function run(command) {
  console.log(`\n> ${command}`);
  execSync(command, { stdio: "inherit" });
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
  run("npx prisma db push --schema=prisma/schema.postgres.prisma --skip-generate");
  run("npx tsx prisma/seed.ts");
} else {
  run("npx prisma generate --schema=prisma/schema.prisma");
}

run("npx next build");
