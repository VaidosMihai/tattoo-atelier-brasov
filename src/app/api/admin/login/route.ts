import { NextRequest } from "next/server";
import {
  clearAdminSessionCookie,
  getAdminSession,
  setAdminSessionCookie,
  signAdminToken,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/validation/admin";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const limit = checkRateLimit(`admin-login:${ip}`, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      throw new AppError(
        `Prea multe încercări de autentificare. Încearcă din nou în ${limit.retryAfterSeconds} secunde.`,
        429,
        "RATE_LIMIT_EXCEEDED"
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("E-mail sau parolă invalidă.", 400, "VALIDATION_ERROR");
    }

    const emailLimit = checkRateLimit(
      `admin-login-email:${parsed.data.email.toLowerCase()}`,
      10,
      10 * 60 * 1000
    );
    if (!emailLimit.allowed) {
      throw new AppError(
        `Prea multe încercări pentru acest cont. Încearcă din nou în ${emailLimit.retryAfterSeconds} secunde.`,
        429,
        "RATE_LIMIT_EXCEEDED"
      );
    }

    const admin = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email },
    });

    if (!admin) {
      throw new AppError(
        "Date de autentificare incorecte.",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    const valid = await verifyPassword(parsed.data.password, admin.passwordHash);
    if (!valid) {
      throw new AppError(
        "Date de autentificare incorecte.",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    const token = await signAdminToken({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
    });

    await setAdminSessionCookie(token);

    return jsonOk({
      user: { id: admin.id, email: admin.email, name: admin.name },
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      throw new AppError("Neautentificat.", 401, "UNAUTHORIZED");
    }
    return jsonOk({ user: session });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return jsonOk({ ok: true });
}
