import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { revalidatePublicSite } from "@/lib/revalidate";
import { siteSettingsUpdateSchema } from "@/lib/validation/admin";

export async function GET() {
  try {
    await requireAdminSession();
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });
    return jsonOk({ settings });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json().catch(() => null);
    const parsed = siteSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Date invalide pentru setări.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const updated = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: parsed.data,
      create: { id: "default", ...parsed.data },
    });

    revalidatePublicSite();
    return jsonOk({ settings: updated });
  } catch (error) {
    return jsonError(error);
  }
}
