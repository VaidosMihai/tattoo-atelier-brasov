import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { translateRoToEnBatch } from "@/lib/i18n/translate";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const translateRequestSchema = z.object({
  fields: z
    .record(z.string().trim().min(1).max(60), z.string().max(5000))
    .refine((obj) => Object.keys(obj).length <= 20, {
      message: "Se pot traduce maximum 20 de câmpuri simultan.",
    }),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();

    const ip = getClientIp(req.headers);
    const rate = checkRateLimit(`admin-translate:${ip}`, 30, 60_000);
    if (!rate.allowed) {
      throw new AppError(
        `Prea multe solicitări de traducere. Încearcă din nou în ${rate.retryAfterSeconds}s.`,
        429,
        "RATE_LIMITED"
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = translateRequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Date invalide pentru traducere.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const result = await translateRoToEnBatch(parsed.data.fields);
    return jsonOk({
      translations: result.translations,
      configured: result.configured,
      provider: result.provider,
      error: result.error,
    });
  } catch (error) {
    return jsonError(error);
  }
}
