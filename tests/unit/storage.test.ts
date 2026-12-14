import { describe, expect, it } from "vitest";
import {
  assertSafeFilename,
  DatabaseStorageProvider,
  detectImageTypeFromBuffer,
  LocalStorageProvider,
} from "@/lib/storage";

describe("Storage & Upload Security", () => {
  it("detects PNG, JPEG, and WEBP magic bytes accurately", () => {
    const pngHeader = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    expect(detectImageTypeFromBuffer(pngHeader)?.ext).toBe("png");

    const jpgHeader = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    ]);
    expect(detectImageTypeFromBuffer(jpgHeader)?.ext).toBe("jpg");

    const webpHeader = Buffer.from("RIFF1234WEBP", "ascii");
    expect(detectImageTypeFromBuffer(webpHeader)?.ext).toBe("webp");
  });

  it("rejects spoofed text file pretending to be PNG", async () => {
    const provider = new LocalStorageProvider();
    const fakeFile = new File(["<script>alert(1)</script>"], "evil.png", {
      type: "image/png",
    });
    await expect(provider.saveImage(fakeFile, "private")).rejects.toThrow(
      /nu corespunde unei imagini valide/
    );
  });

  it("rejects path traversal filenames", () => {
    expect(() => assertSafeFilename("../../.env")).toThrow();
    expect(() => assertSafeFilename("../secret.png")).toThrow();
    expect(() =>
      assertSafeFilename("a1b2c3d4-e5f6-4789-abcd-0123456789ef.png")
    ).not.toThrow();
  });

  it("persists, enforces zone isolation, and deletes assets in DatabaseStorageProvider", async () => {
    const dbStorage = new DatabaseStorageProvider();
    const pngBytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64"
    );
    const file = new File([pngBytes], "db-test.png", { type: "image/png" });
    const saved = await dbStorage.saveImage(file, "private");
    expect(saved.urlPath).toBe(`/api/admin/uploads/${saved.filename}`);

    const readPrivate = await dbStorage.readImage(saved.filename, "private");
    expect(readPrivate.mimeType).toBe("image/png");
    expect(readPrivate.buffer.equals(pngBytes)).toBe(true);

    // Public zone must never read a private asset
    await expect(dbStorage.readImage(saved.filename, "public")).rejects.toThrow(
      /nu a fost găsit/
    );

    await dbStorage.deleteImage(saved.filename, "private");
    await expect(
      dbStorage.readImage(saved.filename, "private")
    ).rejects.toThrow(/nu a fost găsit/);
  });
});
