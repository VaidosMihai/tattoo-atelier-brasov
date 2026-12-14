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

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = pricingTierSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("Date invalide.", 400, "VALIDATION_ERROR");
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      PRICING_TIER_EN_PAIRS
    );

    const tier = await prisma.pricingTier.update({
      where: { id },
      data,
    });
    revalidatePublicSite();
    return jsonOk({ tier, autoTranslatedCount: translatedKeys.length });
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
    await prisma.pricingTier.delete({ where: { id } });
    revalidatePublicSite();
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
