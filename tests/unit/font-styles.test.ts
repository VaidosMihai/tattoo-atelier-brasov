import { describe, expect, it } from "vitest";
import {
  buildGoogleFontsHref,
  DEFAULT_FONT_STYLE_ID,
  FONT_STYLES,
  getAllGoogleFontFamilies,
  getFontStyleById,
} from "@/lib/font-styles";

describe("font-styles catalog", () => {
  it("contains exactly 20 unique studio presets covering all 4 categories", () => {
    expect(FONT_STYLES).toHaveLength(20);
    const ids = new Set(FONT_STYLES.map((s) => s.id));
    expect(ids.size).toBe(20);

    const categories = new Set(FONT_STYLES.map((s) => s.category));
    expect(categories).toEqual(
      new Set(["gothic", "script", "editorial", "modern"])
    );
  });

  it("resolves known presets and falls back to default for invalid IDs", () => {
    expect(DEFAULT_FONT_STYLE_ID).toBe("pirata");
    expect(getFontStyleById("pirata").id).toBe("pirata");
    expect(getFontStyleById("blacksword").id).toBe("blacksword");
    expect(getFontStyleById("cinzel").id).toBe("cinzel");
    expect(getFontStyleById("medieval-sharp").id).toBe("medieval-sharp");
    expect(getFontStyleById("unknown-font").id).toBe("pirata");
    expect(getFontStyleById(null).id).toBe("pirata");
    expect(getFontStyleById(undefined).id).toBe("pirata");
  });

  it("builds deduplicated Google Fonts CSS2 URLs and returns null for empty lists", () => {
    expect(buildGoogleFontsHref([])).toBeNull();
    expect(buildGoogleFontsHref(["", "   "])).toBeNull();

    const href = buildGoogleFontsHref([
      "Cinzel:wght@400;500;600;700",
      "Italianno",
      "Cinzel:wght@400;500;600;700",
    ]);
    expect(href).toBe(
      "https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Italianno&display=swap"
    );
  });

  it("returns unique non-empty families across all presets", () => {
    const families = getAllGoogleFontFamilies();
    expect(families.length).toBeGreaterThanOrEqual(20);
    expect(new Set(families).size).toBe(families.length);
    for (const family of families) {
      expect(family.trim().length).toBeGreaterThan(0);
    }
  });
});
