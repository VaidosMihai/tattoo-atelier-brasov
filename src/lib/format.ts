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

/**
 * Formats a booking size label from a pricing tier name and optional cm range in its description.
 */
export function formatPricingTierSizeLabel(
  tierName: string,
  description: string
): string {
  const name = tierName.trim();
  if (!name) return "";
  if (/\bcm\b/i.test(name)) return name;

  const betweenMatch = description.match(
    /(?:între|intre|between)\s+(\d+(?:[.,]\d+)?)\s*(?:și|si|and)\s*(\d+(?:[.,]\d+)?)\s*cm\b/i
  );
  if (betweenMatch) {
    return `${name} (${betweenMatch[1]}–${betweenMatch[2]} cm)`;
  }

  const rangeMatch = description.match(
    /(\d+(?:[.,]\d+)?)\s*([–—-]|x)\s*(\d+(?:[.,]\d+)?)\s*cm\b/i
  );
  if (rangeMatch) {
    const sep = rangeMatch[2].toLowerCase() === "x" ? " x " : "–";
    return `${name} (${rangeMatch[1]}${sep}${rangeMatch[3]} cm)`;
  }

  const maxMatch = description.match(
    /(?:până la|pana la|up to|maxim|max\.?)\s*(?:aprox\.?|aproximativ|roughly)?\s*(\d+(?:[.,]\d+)?)\s*cm\b/i
  );
  if (maxMatch) {
    return `${name} (≤ ${maxMatch[1]} cm)`;
  }

  return name;
}
