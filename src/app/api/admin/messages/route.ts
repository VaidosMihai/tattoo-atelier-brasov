import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/errors";

export async function GET() {
  try {
    await requireAdminSession();
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
    return jsonOk({ messages });
  } catch (error) {
    return jsonError(error);
  }
}
