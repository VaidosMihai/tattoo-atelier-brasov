import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import {
  AFTERCARE_STEP_EN_PAIRS,
  fillMissingEnglishFields,
} from "@/lib/i18n/translate";
import { revalidatePublicSite } from "@/lib/revalidate";
import { aftercareStepSchema } from "@/lib/validation/admin";

export async function GET() {
  try {
    await requireAdminSession();
    const steps = await prisma.aftercareStep.findMany({
      orderBy: [{ sortOrder: "asc" }, { stepNumber: "asc" }],
    });
    return jsonOk({ steps });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json().catch(() => null);
    const parsed = aftercareStepSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ||
          "Date invalide pentru etapa de aftercare.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const { data, translatedKeys } = await fillMissingEnglishFields(
      parsed.data,
      AFTERCARE_STEP_EN_PAIRS
    );

    const step = await prisma.aftercareStep.create({ data });
    revalidatePublicSite();
    return jsonOk({ step, autoTranslatedCount: translatedKeys.length }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
