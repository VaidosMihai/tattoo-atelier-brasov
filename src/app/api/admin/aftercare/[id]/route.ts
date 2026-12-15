import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { revalidatePublicSite } from "@/lib/revalidate";
import {
  AFTERCARE_STEP_EN_PAIRS,
  fillMissingEnglishFields,
} from "@/lib/i18n/translate";
import { aftercareStepSchema } from "@/lib/validation/admin";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = aftercareStepSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("Date invalide pentru etapa de aftercare.", 400, "VALIDATION_ERROR");
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      AFTERCARE_STEP_EN_PAIRS
    );

    const step = await prisma.aftercareStep.update({
      where: { id },
      data,
    });
    revalidatePublicSite();
    return jsonOk({ step, autoTranslatedCount: translatedKeys.length });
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
    await prisma.aftercareStep.delete({ where: { id } });
    revalidatePublicSite();
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
