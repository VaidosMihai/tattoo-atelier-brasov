import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/errors";

export async function GET() {
  try {
    await requireAdminSession();
    const bookings = await prisma.bookingRequest.findMany({
      orderBy: { createdAt: "desc" },
    });
    return jsonOk({ bookings });
  } catch (error) {
    return jsonError(error);
  }
}
