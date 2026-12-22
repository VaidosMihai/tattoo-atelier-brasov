import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import {
  createReviewInviteSchema,
  generateReviewInviteToken,
} from "@/lib/validation/review-invite";

export async function GET() {
  try {
    await requireAdminSession();
    const invites = await prisma.reviewInvite.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return jsonOk({ invites });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json().catch(() => ({}));
    const parsed = createReviewInviteSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ||
          "Date invalide pentru generarea link-ului de recenzie.",
        400,
        "VALIDATION_ERROR"
      );
    }

    const token = generateReviewInviteToken();
    const expiresAt = new Date(
      Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000
    );

    const invite = await prisma.reviewInvite.create({
      data: {
        token,
        clientName: parsed.data.clientName,
        styleLabel: parsed.data.styleLabel,
        bookingId: parsed.data.bookingId,
        expiresAt,
      },
    });

    return jsonOk(
      {
        invite,
        invitePath: `/recenzie/${invite.token}`,
      },
      201
    );
  } catch (error) {
    return jsonError(error);
  }
}
