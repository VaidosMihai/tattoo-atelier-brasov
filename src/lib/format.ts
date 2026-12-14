export function sanitizeTelHref(phone: string): string {
  const cleaned = phone.replace(/[^+0-9]/g, "");
  return cleaned.length >= 6 ? `tel:${cleaned}` : "#contact";
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}
