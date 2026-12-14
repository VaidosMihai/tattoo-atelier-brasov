import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { revalidatePublicSite } from "@/lib/revalidate";
import {
  FAQ_ITEM_EN_PAIRS,
  fillMissingEnglishFields,
} from "@/lib/i18n/translate";
import { faqItemSchema } from "@/lib/validation/admin";

export async function GET() {
  try {
    await requireAdminSession();
    const items = await prisma.faqItem.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return jsonOk({ items });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json().catch(() => null);
    const parsed = faqItemSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("Date invalide pentru întrebare.", 400, "VALIDATION_ERROR");
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      FAQ_ITEM_EN_PAIRS
    );

    const item = await prisma.faqItem.create({ data });
    revalidatePublicSite();
    return jsonOk({ item, autoTranslatedCount: translatedKeys.length }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
