import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";

const messagePatchSchema = z.object({
  isRead: z.boolean().optional(),
  isArchived: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = messagePatchSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("Date invalide.", 400, "VALIDATION_ERROR");
    }

    const message = await prisma.contactMessage.update({
      where: { id },
      data: parsed.data,
    });
    return jsonOk({ message });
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
    await prisma.contactMessage.delete({ where: { id } });
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
