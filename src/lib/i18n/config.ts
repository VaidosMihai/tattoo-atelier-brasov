export type Locale = "ro" | "en";

export const LOCALE_COOKIE_NAME = "atelier_locale";

export function parseLocale(value?: string | null): Locale | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "ro" || normalized.startsWith("ro-")) return "ro";
  if (normalized === "en" || normalized.startsWith("en-")) return "en";
  return null;
}

/**
 * Parses an HTTP Accept-Language header and determines the visitor's initial locale.
 * - If Romanian (`ro` / `ro-*`) is the highest-weighted preferred language, returns "ro".
 * - If a non-Romanian language (e.g. `en-US`, `en-GB`, `fr-FR`, `de-DE`) has higher priority, returns "en".
 * - Defaults to "ro" when the header is absent or empty.
 */
export function detectLocaleFromAcceptLanguage(
  headerValue?: string | null
): Locale {
  if (!headerValue || !headerValue.trim()) {
    return "ro";
  }

  const candidates = headerValue
    .split(",")
    .map((part, index) => {
      const [rawTag, ...params] = part.trim().split(";");
      const tag = (rawTag || "").trim().toLowerCase();
      let q = 1;
      for (const p of params) {
        const match = /^q=([0-9.]+)$/i.exec(p.trim());
        if (match) {
          const parsed = Number.parseFloat(match[1] ?? "1");
          if (!Number.isNaN(parsed)) q = parsed;
        }
      }
      return { tag, q, index };
    })
    .filter((entry) => entry.tag.length > 0 && entry.tag !== "*" && entry.q > 0)
    .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.index - b.index));

  if (candidates.length === 0) {
    return "ro";
  }

  const top = candidates[0]!;
  if (top.tag === "ro" || top.tag.startsWith("ro-")) {
    return "ro";
  }

  return "en";
}

export function resolveLocale(
  cookieValue?: string | null,
  acceptLanguage?: string | null
): Locale {
  const explicit = parseLocale(cookieValue);
  if (explicit) return explicit;
  return detectLocaleFromAcceptLanguage(acceptLanguage);
}

export function localize(
  roValue: string,
  enValue: string | null | undefined,
  locale: Locale
): string {
  if (locale === "en" && enValue && enValue.trim().length > 0) {
    return enValue;
  }
  return roValue;
}
