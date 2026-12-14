import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/errors";

export async function GET() {
  try {
    await requireAdminSession();
    const steps = await prisma.aftercareStep.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return jsonOk({ steps });
  } catch (error) {
    return jsonError(error);
  }
}
