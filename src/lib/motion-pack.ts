import type { Locale } from "@/lib/i18n/config";

export type MotionFlagKey =
  | "heroInk"
  | "marquee"
  | "scrollDivider"
  | "spotlight"
  | "parallax"
  | "preloader"
  | "cursor"
  | "whatsapp";

export type MotionFlags = Record<MotionFlagKey, boolean>;

export const DEFAULT_MOTION_FLAGS: MotionFlags = {
  heroInk: true,
  marquee: true,
  scrollDivider: true,
  spotlight: true,
  parallax: true,
  preloader: false,
  cursor: true,
  whatsapp: true,
};

export const ALL_OFF_MOTION_FLAGS: MotionFlags = {
  heroInk: false,
  marquee: false,
  scrollDivider: false,
  spotlight: false,
  parallax: false,
  preloader: false,
  cursor: false,
  whatsapp: false,
};

export const MOTION_STORAGE_KEY = "bobiink_fx_preview_v1";

/**
 * Safely merges persisted/partial flag overrides onto `DEFAULT_MOTION_FLAGS`.
 */
export function mergeMotionFlags(raw: unknown): MotionFlags {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_MOTION_FLAGS };
  }
  const source = raw as Record<string, unknown>;
  const merged: MotionFlags = { ...DEFAULT_MOTION_FLAGS };
  for (const key of Object.keys(DEFAULT_MOTION_FLAGS) as MotionFlagKey[]) {
    if (typeof source[key] === "boolean") {
      merged[key] = source[key];
    }
  }
  return merged;
}

/**
 * Parses URL search parameters for instant preview toggle (`?fx=off` or `?fx=on`).
 */
export function resolveMotionQueryOverride(search: string): "on" | "off" | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith("?") ? search : `?${search}`);
  const val = params.get("fx")?.trim().toLowerCase();
  if (val === "off" || val === "0" || val === "false") return "off";
  if (val === "on" || val === "1" || val === "true") return "on";
  return null;
}

/**
 * Builds a normalized `wa.me` deep link for real phone numbers, returning `""` for placeholders.
 */
export function buildWhatsAppHref(phone: string, locale: Locale): string {
  const raw = phone.trim();
  if (!raw || /[xX*]/.test(raw)) return "";

  let digits = raw.replace(/\D+/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.length === 10 && digits.startsWith("07")) {
    digits = `4${digits}`;
  }

  if (digits.length < 9) return "";

  const message =
    locale === "en"
      ? "Hello! I would like to discuss a tattoo booking."
      : "Bună! Aș dori informații pentru o programare de tatuaj.";

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a Google Maps search URL ignoring bracketed admin placeholder notes.
 */
export function buildMapsSearchHref(city: string, addressNote?: string): string {
  const cleanCity = city.trim() || "Brașov";
  const cleanNote = (addressNote ?? "").trim();
  const useNote =
    cleanNote.length > 0 &&
    !cleanNote.startsWith("[") &&
    !/editabil/i.test(cleanNote);

  const query = useNote ? `${cleanNote}, ${cleanCity}, Romania` : `${cleanCity}, Romania`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
