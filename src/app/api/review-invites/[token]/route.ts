import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import {
  fillMissingEnglishFields,
  REVIEW_EN_PAIRS,
} from "@/lib/i18n/translate";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { revalidatePublicSite } from "@/lib/revalidate";
import { storageProvider } from "@/lib/storage";
import {
  getReviewInviteStatus,
  MAX_REVIEW_PHOTOS,
  publicReviewSubmissionSchema,
  REVIEW_TOKEN_REGEX,
} from "@/lib/validation/review-invite";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const uploadedFilenames: string[] = [];

  try {
    const ip = getClientIp(req.headers);
    const limit = checkRateLimit(`review-invite:${ip}`, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      throw new AppError(
        `Prea multe încercări. Te rugăm să încerci din nou în ${limit.retryAfterSeconds} secunde.`,
        429,
        "RATE_LIMIT_EXCEEDED"
      );
    }

    const { token } = await context.params;
    if (!REVIEW_TOKEN_REGEX.test(token)) {
      throw new AppError("Link de recenzie invalid.", 404, "INVITE_NOT_FOUND");
    }

    const invite = await prisma.reviewInvite.findUnique({ where: { token } });
    if (!invite) {
      throw new AppError("Link de recenzie invalid.", 404, "INVITE_NOT_FOUND");
    }

    const status = getReviewInviteStatus(invite);
    if (status === "used") {
      throw new AppError(
        "Acest link unic de recenzie a fost deja folosit.",
        409,
        "INVITE_ALREADY_USED"
      );
    }
    if (status === "expired") {
      throw new AppError(
        "Acest link de recenzie a expirat.",
        410,
        "INVITE_EXPIRED"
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

    const parsed = publicReviewSubmissionSchema.safeParse({
      clientName: String(formData.get("clientName") ?? ""),
      rating: String(formData.get("rating") ?? ""),
      styleLabel: String(formData.get("styleLabel") ?? ""),
      content: String(formData.get("content") ?? ""),
    });

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Datele recenziei sunt invalide.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const photoFiles = formData
      .getAll("photos")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (photoFiles.length > MAX_REVIEW_PHOTOS) {
      throw new AppError(
        `Poți atașa cel mult ${MAX_REVIEW_PHOTOS} fotografii.`,
        400,
        "TOO_MANY_FILES"
      );
    }

    const uploadedUrls: string[] = [];
    for (const file of photoFiles) {
      const stored = await storageProvider.saveImage(file, "public");
      uploadedFilenames.push(stored.filename);
      uploadedUrls.push(stored.urlPath);
    }

    const { data: translatedData } = await fillMissingEnglishFields(
      {
        clientName: parsed.data.clientName,
        clientNameEn: "",
        styleLabel: parsed.data.styleLabel,
        styleLabelEn: "",
        content: parsed.data.content,
        contentEn: "",
      },
      REVIEW_EN_PAIRS
    );

    const review = await prisma.$transaction(async (tx) => {
      const claimed = await tx.reviewInvite.updateMany({
        where: { id: invite.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (claimed.count !== 1) {
        throw new AppError(
          "Acest link unic de recenzie a fost deja folosit.",
          409,
          "INVITE_ALREADY_USED"
        );
      }

      const created = await tx.review.create({
        data: {
          clientName: translatedData.clientName,
          clientNameEn: translatedData.clientNameEn,
          rating: parsed.data.rating,
          styleLabel: translatedData.styleLabel,
          styleLabelEn: translatedData.styleLabelEn,
          content: translatedData.content,
          contentEn: translatedData.contentEn,
          tattooImageUrl: uploadedUrls[0] ?? "",
          photosJson: JSON.stringify(uploadedUrls),
          isDemoPlaceholder: false,
          isPublished: true,
        },
      });

      await tx.reviewInvite.update({
        where: { id: invite.id },
        data: { reviewId: created.id },
      });

      return created;
    });

    revalidatePublicSite();
    return jsonOk({ review }, 201);
  } catch (error) {
    for (const fname of uploadedFilenames) {
      await storageProvider.deleteImage(fname, "public").catch(() => undefined);
    }
    return jsonError(error);
  }
}
