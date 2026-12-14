import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { prisma } from "./db";
import { AppError } from "./errors";

export type UploadZone = "public" | "private";

export interface StoredFileResult {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  urlPath: string;
}

export interface StorageProvider {
  saveImage(file: File, zone: UploadZone): Promise<StoredFileResult>;
  readImage(filename: string, zone: UploadZone): Promise<{
    buffer: Buffer;
    mimeType: string;
  }>;
  deleteImage(filename: string, zone: UploadZone): Promise<void>;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_BOOKING_FILES = 5;

const SAFE_FILENAME_REGEX = /^[a-f0-9-]{16,64}\.(jpg|jpeg|png|webp)$/i;

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

/**
 * Inspect magic bytes so spoofed extensions or MIME headers are rejected.
 */
export function detectImageTypeFromBuffer(
  buffer: Buffer
): { ext: "jpg" | "png" | "webp"; mimeType: string } | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mimeType: "image/jpeg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: "png", mimeType: "image/png" };
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mimeType: "image/webp" };
  }

  return null;
}

export function assertSafeFilename(filename: string): string {
  if (!SAFE_FILENAME_REGEX.test(filename)) {
    throw new AppError("Nume de fișier invalid.", 400, "INVALID_FILENAME");
  }
  return filename;
}

async function validateAndPrepareImage(file: File): Promise<{
  buffer: Buffer;
  filename: string;
  mimeType: string;
}> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new AppError(
      "Format de imagine neacceptat. Sunt permise doar fișiere JPG, PNG sau WEBP.",
      400,
      "INVALID_FILE_TYPE"
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new AppError(
      "Dimensiunea fișierului trebuie să fie între 1 byte și 5 MB.",
      400,
      "FILE_TOO_LARGE"
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detected = detectImageTypeFromBuffer(buffer);
  if (!detected) {
    throw new AppError(
      "Conținutul fișierului nu corespunde unei imagini valide (JPG, PNG, WEBP).",
      400,
      "INVALID_FILE_SIGNATURE"
    );
  }

  return {
    buffer,
    filename: `${crypto.randomUUID()}.${detected.ext}`,
    mimeType: detected.mimeType,
  };
}

function buildZoneUrlPath(filename: string, zone: UploadZone): string {
  return zone === "public"
    ? `/api/uploads/public/${filename}`
    : `/api/admin/uploads/${filename}`;
}

function getZoneDirectory(zone: UploadZone): string {
  const baseDir = path.resolve(process.cwd(), "storage");
  return path.join(
    baseDir,
    zone === "public" ? "public-uploads" : "private-uploads"
  );
}

export class LocalStorageProvider implements StorageProvider {
  async saveImage(file: File, zone: UploadZone): Promise<StoredFileResult> {
    const { buffer, filename, mimeType } = await validateAndPrepareImage(file);
    const dir = getZoneDirectory(zone);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, filename), buffer);

    return {
      filename,
      mimeType,
      sizeBytes: buffer.length,
      urlPath: buildZoneUrlPath(filename, zone),
    };
  }

  async readImage(
    filename: string,
    zone: UploadZone
  ): Promise<{ buffer: Buffer; mimeType: string }> {
    const safeName = assertSafeFilename(filename);
    const dir = getZoneDirectory(zone);
    const targetPath = path.resolve(dir, safeName);

    if (!targetPath.startsWith(dir + path.sep)) {
      throw new AppError("Acces interzis.", 403, "FORBIDDEN");
    }

    try {
      const buffer = await fs.readFile(targetPath);
      const detected = detectImageTypeFromBuffer(buffer);
      return {
        buffer,
        mimeType: detected?.mimeType ?? "application/octet-stream",
      };
    } catch {
      throw new AppError("Fișierul nu a fost găsit.", 404, "FILE_NOT_FOUND");
    }
  }

  async deleteImage(filename: string, zone: UploadZone): Promise<void> {
    const safeName = assertSafeFilename(filename);
    const dir = getZoneDirectory(zone);
    const targetPath = path.resolve(dir, safeName);
    if (!targetPath.startsWith(dir + path.sep)) return;
    await fs.rm(targetPath, { force: true });
  }
}

/**
 * Serverless-safe storage backed by Prisma `StoredAsset` (SQLite/PostgreSQL).
 * Automatically used on Vercel where local disk writes are ephemeral.
 */
export class DatabaseStorageProvider implements StorageProvider {
  async saveImage(file: File, zone: UploadZone): Promise<StoredFileResult> {
    const { buffer, filename, mimeType } = await validateAndPrepareImage(file);

    await prisma.storedAsset.create({
      data: {
        filename,
        zone,
        mimeType,
        sizeBytes: buffer.length,
        data: new Uint8Array(buffer),
      },
    });

    return {
      filename,
      mimeType,
      sizeBytes: buffer.length,
      urlPath: buildZoneUrlPath(filename, zone),
    };
  }

  async readImage(
    filename: string,
    zone: UploadZone
  ): Promise<{ buffer: Buffer; mimeType: string }> {
    const safeName = assertSafeFilename(filename);
    const asset = await prisma.storedAsset.findFirst({
      where: { filename: safeName, zone },
    });
    if (!asset) {
      throw new AppError("Fișierul nu a fost găsit.", 404, "FILE_NOT_FOUND");
    }
    return {
      buffer: Buffer.from(asset.data),
      mimeType: asset.mimeType,
    };
  }

  async deleteImage(filename: string, zone: UploadZone): Promise<void> {
    const safeName = assertSafeFilename(filename);
    await prisma.storedAsset.deleteMany({
      where: { filename: safeName, zone },
    });
  }
}

export function createStorageProvider(): StorageProvider {
  const useDatabase =
    process.env.VERCEL === "1" || process.env.STORAGE_DRIVER === "database";
  return useDatabase
    ? new DatabaseStorageProvider()
    : new LocalStorageProvider();
}

export const storageProvider: StorageProvider = createStorageProvider();
