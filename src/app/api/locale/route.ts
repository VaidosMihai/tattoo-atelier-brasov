import { NextRequest } from "next/server";
import { z } from "zod";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { LOCALE_COOKIE_NAME } from "@/lib/i18n/config";

const localeBodySchema = z.object({
  locale: z.enum(["ro", "en"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = localeBodySchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("Limbă invalidă.", 400, "INVALID_LOCALE");
    }

    const res = jsonOk({ locale: parsed.data.locale });
    res.cookies.set(LOCALE_COOKIE_NAME, parsed.data.locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure:
        process.env.NODE_ENV === "production" &&
        (process.env.VERCEL === "1" ||
          (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://")),
    });
    return res;
  } catch (error) {
    return jsonError(error);
  }
}
