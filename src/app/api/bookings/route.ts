import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { LOCALE_COOKIE_NAME, resolveLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { resolveFormSubmitTarget } from "@/lib/formsubmit";
import { notifyNewBooking } from "@/lib/notifications";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { MAX_BOOKING_FILES, storageProvider } from "@/lib/storage";
import { bookingSubmissionSchema } from "@/lib/validation/booking";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const limit = checkRateLimit(`bookings:${ip}`, 8, 10 * 60 * 1000);
    if (!limit.allowed) {
      throw new AppError(
        `Prea multe solicitări trimise. Te rugăm să încerci din nou în ${limit.retryAfterSeconds} secunde.`,
        429,
        "RATE_LIMIT_EXCEEDED"
      );
    }

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      throw new AppError(
        "Cerere invalidă. Formularul trebuie trimis ca multipart/form-data.",
        400,
        "INVALID_FORM_DATA"
      );
    }
    const rawPayload = {
      fullName: String(formData.get("fullName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      desiredStyle: String(formData.get("desiredStyle") ?? ""),
      bodyZone: String(formData.get("bodyZone") ?? ""),
      approxSize: String(formData.get("approxSize") ?? ""),
      projectDescription: String(formData.get("projectDescription") ?? ""),
      preferredDate: String(formData.get("preferredDate") ?? ""),
    };

    const parsed = bookingSubmissionSchema.safeParse(rawPayload);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Datele formularului sunt invalide.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const uploadedFiles = formData
      .getAll("referenceImages")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (uploadedFiles.length > MAX_BOOKING_FILES) {
      throw new AppError(
        `Poți încărca cel mult ${MAX_BOOKING_FILES} imagini de referință.`,
        400,
        "TOO_MANY_FILES"
      );
    }

    const savedFilenames: string[] = [];
    try {
      for (const file of uploadedFiles) {
        const stored = await storageProvider.saveImage(file, "private");
        savedFilenames.push(stored.filename);
      }
    } catch (uploadError) {
      for (const fname of savedFilenames) {
        await storageProvider.deleteImage(fname, "private").catch(() => undefined);
      }
      throw uploadError;
    }

    // Invariant: client-supplied status is never trusted; bookings ALWAYS start as PENDING_REVIEW
    let booking;
    try {
      booking = await prisma.bookingRequest.create({
        data: {
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          email: parsed.data.email,
          desiredStyle: parsed.data.desiredStyle,
          bodyZone: parsed.data.bodyZone,
          approxSize: parsed.data.approxSize,
          projectDescription: parsed.data.projectDescription,
          preferredDate: parsed.data.preferredDate,
          status: "PENDING_REVIEW",
          referenceImages: JSON.stringify(savedFilenames),
        },
      });
    } catch (dbErr) {
      for (const fname of savedFilenames) {
        await storageProvider.deleteImage(fname, "private").catch(() => undefined);
      }
      throw dbErr;
    }

    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { email: true, studioName: true },
    });

    const serverNotified = await notifyNewBooking(
      {
        bookingId: booking.id,
        fullName: booking.fullName,
        phone: booking.phone,
        email: booking.email,
        desiredStyle: booking.desiredStyle,
        preferredDate: booking.preferredDate,
        bodyZone: booking.bodyZone,
        approxSize: booking.approxSize,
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
        id: booking.id,
        status: booking.status,
        message: dict.booking.apiSuccessMessage,
        formSubmitTarget,
        studioName: settings?.studioName || "Bobiink",
      },
      201
    );
  } catch (error) {
    return jsonError(error);
  }
}
