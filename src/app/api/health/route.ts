import { prisma } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/errors";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return jsonOk({ status: "ok", timestamp: new Date().toISOString() });
  } catch (error) {
    return jsonError(error);
  }
}
