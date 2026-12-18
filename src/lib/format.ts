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

export interface ParsedIncludesList {
  heading: string | null;
  items: string[];
  plainText: string | null;
}

function stripBulletPrefix(line: string): string {
  return line.replace(/^[-*•–—]\s*/, "").trim();
}

export function parseIncludesList(raw: string): ParsedIncludesList {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    return { heading: null, items: [], plainText: null };
  }

  if (lines.length === 1) {
    if (/^[-*•–—]\s+/.test(lines[0])) {
      const singleItem = stripBulletPrefix(lines[0]);
      return {
        heading: null,
        items: singleItem ? [singleItem] : [],
        plainText: null,
      };
    }
    return { heading: null, items: [], plainText: lines[0] };
  }

  const first = lines[0];
  const firstIsHeading =
    first.endsWith(":") && !/^[-*•–—]\s*/.test(first);

  if (firstIsHeading) {
    return {
      heading: first,
      items: lines.slice(1).map(stripBulletPrefix).filter(Boolean),
      plainText: null,
    };
  }

  return {
    heading: null,
    items: lines.map(stripBulletPrefix).filter(Boolean),
    plainText: null,
  };
}
