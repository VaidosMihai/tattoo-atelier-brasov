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

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Date invalide.",
        400,
        "VALIDATION_ERROR"
      );
    }

    const duplicate = await prisma.styleCategory.findFirst({
      where: { slug: parsed.data.slug, NOT: { id } },
    });
    if (duplicate) {
      throw new AppError("Acest slug este deja utilizat.", 409, "DUPLICATE_SLUG");
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      CATEGORY_EN_PAIRS
    );

    const category = await prisma.styleCategory.update({
      where: { id },
      data,
      include: { _count: { select: { works: true } } },
    });
    revalidatePublicSite();
    return jsonOk({ category, autoTranslatedCount: translatedKeys.length });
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
    await prisma.styleCategory.delete({ where: { id } });
    revalidatePublicSite();
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
