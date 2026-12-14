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

export async function GET() {
  try {
    await requireAdminSession();
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: "desc" },
    });
    return jsonOk({ reviews });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json().catch(() => null);
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("Date invalide pentru recenzie.", 400, "VALIDATION_ERROR");
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      REVIEW_EN_PAIRS
    );

    const review = await prisma.review.create({ data });
    revalidatePublicSite();
    return jsonOk({ review, autoTranslatedCount: translatedKeys.length }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
