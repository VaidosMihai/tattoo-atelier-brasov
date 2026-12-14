import { NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import { storageProvider } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      throw new AppError("Te rugăm să selectezi o imagine.", 400, "MISSING_FILE");
    }

    const stored = await storageProvider.saveImage(file, "public");
    return jsonOk(stored, 201);
  } catch (error) {
    return jsonError(error);
  }
}
