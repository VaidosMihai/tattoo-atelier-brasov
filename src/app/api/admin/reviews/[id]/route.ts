import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { revalidatePublicSite } from "@/lib/revalidate";
import {
  fillMissingEnglishFields,
  REVIEW_EN_PAIRS,
} from "@/lib/i18n/translate";
import { reviewSchema } from "@/lib/validation/admin";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("Date invalide.", 400, "VALIDATION_ERROR");
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      REVIEW_EN_PAIRS
    );

    const review = await prisma.review.update({
      where: { id },
      data,
    });
    revalidatePublicSite();
    return jsonOk({ review, autoTranslatedCount: translatedKeys.length });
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
    await prisma.review.delete({ where: { id } });
    revalidatePublicSite();
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
