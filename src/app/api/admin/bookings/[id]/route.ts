import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { storageProvider } from "@/lib/storage";
import { adminBookingUpdateSchema } from "@/lib/validation/booking";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = adminBookingUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("Status sau note invalide.", 400, "VALIDATION_ERROR");
    }

    const booking = await prisma.bookingRequest.update({
      where: { id },
      data: {
        status: parsed.data.status,
        artistNotes: parsed.data.artistNotes,
      },
    });
    return jsonOk({ booking });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const deleted = await prisma.bookingRequest.delete({ where: { id } });
    try {
      const refs = JSON.parse(deleted.referenceImages || "[]") as string[];
      for (const fname of refs) {
        await storageProvider.deleteImage(fname, "private").catch(() => undefined);
      }
    } catch {
      // ignore malformed JSON
    }
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
