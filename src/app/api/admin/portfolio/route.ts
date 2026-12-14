import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { revalidatePublicSite } from "@/lib/revalidate";
import {
  fillMissingEnglishFields,
  TATTOO_WORK_EN_PAIRS,
} from "@/lib/i18n/translate";
import { tattooWorkSchema } from "@/lib/validation/admin";

export async function GET() {
  try {
    await requireAdminSession();
    const works = await prisma.tattooWork.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: { category: { select: { id: true, name: true, slug: true } } },
    });
    return jsonOk({ works });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json().catch(() => null);
    const parsed = tattooWorkSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Date invalide pentru lucrare.",
        400,
        "VALIDATION_ERROR"
      );
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      TATTOO_WORK_EN_PAIRS
    );

    const work = await prisma.tattooWork.create({
      data,
      include: { category: { select: { id: true, name: true, slug: true } } },
    });
    revalidatePublicSite();
    return jsonOk({ work, autoTranslatedCount: translatedKeys.length }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
