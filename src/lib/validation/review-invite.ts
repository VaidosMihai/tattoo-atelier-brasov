import { z } from "zod";

export const MAX_REVIEW_PHOTOS = 3;
export const REVIEW_TOKEN_REGEX = /^[A-Za-z0-9_-]{16,64}$/;

export function generateReviewInviteToken(): string {
  const bytes = new Uint8Array(24);
  globalThis.crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  const base64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const createReviewInviteSchema = z.object({
  clientName: z.string().trim().max(100).optional().default(""),
  styleLabel: z.string().trim().max(80).optional().default(""),
  bookingId: z.string().trim().max(64).optional().default(""),
  expiresInDays: z.coerce.number().int().min(1).max(365).optional().default(30),
});

export const publicReviewSubmissionSchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(2, "Te rugăm să introduci numele (minim 2 caractere).")
    .max(100, "Numele este prea lung (maxim 100 caractere)."),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Selectează un rating între 1 și 5 stele.")
    .max(5, "Selectează un rating între 1 și 5 stele."),
  styleLabel: z.string().trim().max(80).optional().default(""),
  content: z
    .string()
    .trim()
    .min(10, "Recenzia trebuie să conțină cel puțin 10 caractere.")
    .max(1500, "Recenzia este prea lungă (maxim 1500 caractere)."),
});

export type ReviewInviteStatus = "active" | "used" | "expired";

export function getReviewInviteStatus(
  invite: { usedAt: Date | string | null; expiresAt: Date | string | null },
  now = new Date()
): ReviewInviteStatus {
  if (invite.usedAt) return "used";
  if (invite.expiresAt) {
    const exp =
      invite.expiresAt instanceof Date
        ? invite.expiresAt
        : new Date(invite.expiresAt);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() < now.getTime()) {
      return "expired";
    }
  }
  return "active";
}

export function parseReviewPhotos(
  tattooImageUrl: string,
  photosJson?: string | null
): string[] {
  const result: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (raw: unknown) => {
    if (typeof raw !== "string") return;
    const clean = raw.trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    result.push(clean);
  };

  pushUnique(tattooImageUrl);

  if (photosJson) {
    try {
      const parsed = JSON.parse(photosJson);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          pushUnique(item);
        }
      }
    } catch {
      // Ignore malformed JSON gracefully
    }
  }

  return result;
}
