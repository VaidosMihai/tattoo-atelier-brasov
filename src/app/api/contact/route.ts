import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { LOCALE_COOKIE_NAME, resolveLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { resolveFormSubmitTarget } from "@/lib/formsubmit";
import { notifyNewContactMessage } from "@/lib/notifications";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactSubmissionSchema } from "@/lib/validation/contact";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const limit = checkRateLimit(`contact:${ip}`, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      throw new AppError(
        `Prea multe mesaje trimise. Te rugăm să încerci din nou în ${limit.retryAfterSeconds} secunde.`,
        429,
        "RATE_LIMIT_EXCEEDED"
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = contactSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Datele formularului sunt invalide.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const saved = await prisma.contactMessage.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone ?? "",
        subject: parsed.data.subject ?? "",
        message: parsed.data.message,
      },
    });

    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { email: true, studioName: true },
    });

    const serverNotified = await notifyNewContactMessage(
      {
        messageId: saved.id,
        fullName: saved.fullName,
        email: saved.email,
        phone: saved.phone,
        subject: saved.subject,
        message: saved.message,
      },
      settings?.email
    );
    const formSubmitTarget = serverNotified
      ? null
      : resolveFormSubmitTarget(settings?.email);

    const locale = resolveLocale(
      req.cookies.get(LOCALE_COOKIE_NAME)?.value,
      req.headers.get("accept-language")
    );
    const dict = getDictionary(locale);

    return jsonOk(
      {
        id: saved.id,
        message: dict.contact.apiSuccessMessage,
        formSubmitTarget,
        studioName: settings?.studioName || "Bobiink",
      },
      201
    );
  } catch (error) {
    return jsonError(error);
  }
}
