import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { jsonError } from "@/lib/errors";
import { storageProvider } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    await requireAdminSession();
    const { filename } = await context.params;
    const { buffer, mimeType } = await storageProvider.readImage(
      filename,
      "private"
    );

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
