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

export type RichTextBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

const BULLET_LINE_RE = /^[-*•–—]\s*/;

function stripBulletPrefix(line: string): string {
  return line.replace(BULLET_LINE_RE, "").trim();
}

function splitBulletParts(line: string): string[] {
  if (line.includes("•")) {
    const parts = line
      .split("•")
      .map((part) => stripBulletPrefix(part))
      .filter(Boolean);
    if (parts.length > 0) return parts;
  }
  const single = stripBulletPrefix(line);
  return single ? [single] : [];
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
    const line = lines[0];
    const colonIdx = line.indexOf(":");
    const bulletIdx = line.indexOf("•");
    if (
      colonIdx > 0 &&
      !line.slice(colonIdx + 1).startsWith("//") &&
      bulletIdx > colonIdx
    ) {
      const heading = line.slice(0, colonIdx + 1).trim();
      const items = splitBulletParts(line.slice(colonIdx + 1).trim());
      return { heading, items, plainText: null };
    }

    if (line.includes("•")) {
      const parts = line
        .split("•")
        .map((part) => stripBulletPrefix(part))
        .filter(Boolean);
      if (parts.length >= 2 || BULLET_LINE_RE.test(line)) {
        return { heading: null, items: parts, plainText: null };
      }
    }

    if (/^[-*•–—]\s+/.test(line)) {
      const singleItem = stripBulletPrefix(line);
      return {
        heading: null,
        items: singleItem ? [singleItem] : [],
        plainText: null,
      };
    }
    return { heading: null, items: [], plainText: line };
  }

  const first = lines[0];
  const firstIsPureHeading =
    first.endsWith(":") && !BULLET_LINE_RE.test(first);

  if (firstIsPureHeading) {
    return {
      heading: first,
      items: lines.slice(1).flatMap(splitBulletParts),
      plainText: null,
    };
  }

  const colonIdx = first.indexOf(":");
  if (
    colonIdx > 0 &&
    !first.endsWith(":") &&
    !first.slice(colonIdx + 1).startsWith("//") &&
    !BULLET_LINE_RE.test(first)
  ) {
    const heading = first.slice(0, colonIdx + 1).trim();
    const restOfFirst = first.slice(colonIdx + 1).trim();
    const items = [
      ...splitBulletParts(restOfFirst),
      ...lines.slice(1).flatMap(splitBulletParts),
    ];
    return { heading, items, plainText: null };
  }

  return {
    heading: null,
    items: lines.flatMap(splitBulletParts),
    plainText: null,
  };
}

export function parseRichTextBlocks(raw: string): RichTextBlock[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const blocks: RichTextBlock[] = [];

  for (const line of lines) {
    const isPrefixedBullet =
      BULLET_LINE_RE.test(line) && stripBulletPrefix(line).length > 0;
    const inlineParts = line.includes("•")
      ? line
          .split("•")
          .map((part) => stripBulletPrefix(part))
          .filter(Boolean)
      : [];
    const isInlineBulletList = inlineParts.length >= 2;

    if (isPrefixedBullet || isInlineBulletList) {
      const items = isInlineBulletList ? inlineParts : splitBulletParts(line);
      if (items.length > 0) {
        const last = blocks[blocks.length - 1];
        if (last && last.type === "list") {
          last.items.push(...items);
        } else {
          blocks.push({ type: "list", items: [...items] });
        }
      }
      continue;
    }

    blocks.push({ type: "paragraph", text: line });
  }

  return blocks;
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
