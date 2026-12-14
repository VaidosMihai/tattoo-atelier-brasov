import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { revalidatePublicSite } from "@/lib/revalidate";
import {
  fillMissingEnglishFields,
  PRICING_TIER_EN_PAIRS,
} from "@/lib/i18n/translate";
import { pricingTierSchema } from "@/lib/validation/admin";

export async function GET() {
  try {
    await requireAdminSession();
    const tiers = await prisma.pricingTier.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return jsonOk({ tiers });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json().catch(() => null);
    const parsed = pricingTierSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Date invalide pentru tarif.",
        400,
        "VALIDATION_ERROR"
      );
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      PRICING_TIER_EN_PAIRS
    );

    const tier = await prisma.pricingTier.create({ data });
    revalidatePublicSite();
    return jsonOk({ tier, autoTranslatedCount: translatedKeys.length }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
