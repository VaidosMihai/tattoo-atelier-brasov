import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { revalidatePublicSite } from "@/lib/revalidate";
import {
  CATEGORY_EN_PAIRS,
  fillMissingEnglishFields,
} from "@/lib/i18n/translate";
import { categorySchema } from "@/lib/validation/admin";

export async function GET() {
  try {
    await requireAdminSession();
    const categories = await prisma.styleCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { _count: { select: { works: true } } },
    });
    return jsonOk({ categories });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json().catch(() => null);
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Date invalide pentru categorie.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const exists = await prisma.styleCategory.findUnique({
      where: { slug: parsed.data.slug },
    });
    if (exists) {
      throw new AppError(
        "Există deja o categorie cu acest slug.",
        409,
        "DUPLICATE_SLUG"
      );
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      CATEGORY_EN_PAIRS
    );

    const category = await prisma.styleCategory.create({ data });
    revalidatePublicSite();
    return jsonOk(
      { category, autoTranslatedCount: translatedKeys.length },
      201
    );
  } catch (error) {
    return jsonError(error);
  }
}
