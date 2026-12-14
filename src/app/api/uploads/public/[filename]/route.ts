import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/errors";
import { storageProvider } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const { buffer, mimeType } = await storageProvider.readImage(
      filename,
      "public"
    );

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
