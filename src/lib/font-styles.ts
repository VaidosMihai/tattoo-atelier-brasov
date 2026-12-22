export type FontCategory = "gothic" | "script" | "editorial" | "modern";

export interface FontStyleOption {
  id: string;
  label: string;
  subtitle: string;
  category: FontCategory;
  displayFamily: string;
  serifFamily: string;
  sansFamily: string;
  googleFamilies: string[];
  previewSizeClass: string;
}

export const DEFAULT_FONT_STYLE_ID = "pirata";
export const FONT_STYLE_STORAGE_KEY = "tattoo-font-style";

const BASE_SERIF = "var(--font-serif-base), serif";
const BASE_SANS = "var(--font-sans-base), system-ui, sans-serif";

const EB_GARAMOND_SPEC = "EB+Garamond:ital,wght@0,400;0,500;1,400";
const CRIMSON_PRO_SPEC = "Crimson+Pro:ital,wght@0,400;0,500;1,400";
const LORA_SPEC = "Lora:ital,wght@0,400;0,500;1,400";
const PLAYFAIR_SPEC = "Playfair+Display:wght@400;600;700";
const DM_SANS_SPEC = "DM+Sans:wght@400;500;600";
const SPACE_GROTESK_SPEC = "Space+Grotesk:wght@400;500;600";
const JAKARTA_SPEC = "Plus+Jakarta+Sans:wght@400;500;600;700";
const MONTSERRAT_SPEC = "Montserrat:wght@400;500;600";

export const FONT_STYLES: FontStyleOption[] = [
  // Gothic (5)
  {
    id: "pirata",
    label: "01 · Dark Pirate Gothic",
    subtitle: "Pirata One · Cormorant · Inter",
    category: "gothic",
    displayFamily: "var(--font-pirata), serif",
    serifFamily: BASE_SERIF,
    sansFamily: BASE_SANS,
    googleFamilies: [],
    previewSizeClass: "text-lg",
  },
  {
    id: "unifraktur",
    label: "02 · Cathedral Blackletter",
    subtitle: "UnifrakturMaguntia · EB Garamond · Inter",
    category: "gothic",
    displayFamily: '"UnifrakturMaguntia", serif',
    serifFamily: '"EB Garamond", serif',
    sansFamily: BASE_SANS,
    googleFamilies: ["UnifrakturMaguntia", EB_GARAMOND_SPEC],
    previewSizeClass: "text-lg",
  },
  {
    id: "grenze-gotisch",
    label: "03 · Neo-Gothic Ink",
    subtitle: "Grenze Gotisch · Cormorant · DM Sans",
    category: "gothic",
    displayFamily: '"Grenze Gotisch", serif',
    serifFamily: BASE_SERIF,
    sansFamily: '"DM Sans", system-ui, sans-serif',
    googleFamilies: ["Grenze+Gotisch:wght@400;600;700", DM_SANS_SPEC],
    previewSizeClass: "text-lg",
  },
  {
    id: "germania",
    label: "04 · Old School Blackwork",
    subtitle: "Germania One · Crimson Pro · Inter",
    category: "gothic",
    displayFamily: '"Germania One", serif',
    serifFamily: '"Crimson Pro", serif',
    sansFamily: BASE_SANS,
    googleFamilies: ["Germania+One", CRIMSON_PRO_SPEC],
    previewSizeClass: "text-lg",
  },
  {
    id: "new-rocker",
    label: "05 · Heavy Metal Studio",
    subtitle: "New Rocker · Lora · Space Grotesk",
    category: "gothic",
    displayFamily: '"New Rocker", serif',
    serifFamily: '"Lora", serif',
    sansFamily: '"Space Grotesk", system-ui, sans-serif',
    googleFamilies: ["New+Rocker", LORA_SPEC, SPACE_GROTESK_SPEC],
    previewSizeClass: "text-lg",
  },

  // Script (6)
  {
    id: "blacksword",
    label: "06 · Blacksword Script",
    subtitle: "Blacksword · Cormorant · Inter",
    category: "script",
    displayFamily: "var(--font-blacksword), cursive",
    serifFamily: BASE_SERIF,
    sansFamily: BASE_SANS,
    googleFamilies: [],
    previewSizeClass: "text-lg",
  },
  {
    id: "italianno",
    label: "07 · Thin Italian Script",
    subtitle: "Italianno · Cormorant · Inter",
    category: "script",
    displayFamily: '"Italianno", cursive',
    serifFamily: BASE_SERIF,
    sansFamily: BASE_SANS,
    googleFamilies: ["Italianno"],
    previewSizeClass: "text-2xl",
  },
  {
    id: "alex-brush",
    label: "08 · Brush Script",
    subtitle: "Alex Brush · Cormorant · Inter",
    category: "script",
    displayFamily: '"Alex Brush", cursive',
    serifFamily: BASE_SERIF,
    sansFamily: BASE_SANS,
    googleFamilies: ["Alex+Brush"],
    previewSizeClass: "text-xl",
  },
  {
    id: "great-vibes",
    label: "09 · Fine Line Calligraphy",
    subtitle: "Great Vibes · Playfair · Jakarta",
    category: "script",
    displayFamily: '"Great Vibes", cursive',
    serifFamily: '"Playfair Display", serif',
    sansFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    googleFamilies: ["Great+Vibes", PLAYFAIR_SPEC, JAKARTA_SPEC],
    previewSizeClass: "text-xl",
  },
  {
    id: "pinyon-script",
    label: "10 · Chicano Royal Script",
    subtitle: "Pinyon Script · EB Garamond · Inter",
    category: "script",
    displayFamily: '"Pinyon Script", cursive',
    serifFamily: '"EB Garamond", serif',
    sansFamily: BASE_SANS,
    googleFamilies: ["Pinyon+Script", EB_GARAMOND_SPEC],
    previewSizeClass: "text-xl",
  },
  {
    id: "allura",
    label: "11 · Delicate Ink Script",
    subtitle: "Allura · Cormorant · Montserrat",
    category: "script",
    displayFamily: '"Allura", cursive',
    serifFamily: BASE_SERIF,
    sansFamily: '"Montserrat", system-ui, sans-serif',
    googleFamilies: ["Allura", MONTSERRAT_SPEC],
    previewSizeClass: "text-xl",
  },

  // Editorial (5)
  {
    id: "cinzel",
    label: "12 · Imperial Roman Classic",
    subtitle: "Cinzel · Cormorant · Jakarta",
    category: "editorial",
    displayFamily: '"Cinzel", serif',
    serifFamily: BASE_SERIF,
    sansFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    googleFamilies: ["Cinzel:wght@400;500;600;700", JAKARTA_SPEC],
    previewSizeClass: "text-lg",
  },
  {
    id: "cinzel-decorative",
    label: "13 · Ornate Atelier Luxury",
    subtitle: "Cinzel Decorative · Cormorant · Inter",
    category: "editorial",
    displayFamily: '"Cinzel Decorative", serif',
    serifFamily: BASE_SERIF,
    sansFamily: BASE_SANS,
    googleFamilies: ["Cinzel+Decorative:wght@400;700"],
    previewSizeClass: "text-lg",
  },
  {
    id: "playfair",
    label: "14 · Editorial Haute Couture",
    subtitle: "Playfair Display · Lora · DM Sans",
    category: "editorial",
    displayFamily: '"Playfair Display", serif',
    serifFamily: '"Lora", serif',
    sansFamily: '"DM Sans", system-ui, sans-serif',
    googleFamilies: [PLAYFAIR_SPEC, LORA_SPEC, DM_SANS_SPEC],
    previewSizeClass: "text-lg",
  },
  {
    id: "cormorant-unicase",
    label: "15 · Noir Gallery Serif",
    subtitle: "Cormorant Unicase · Cormorant · Inter",
    category: "editorial",
    displayFamily: '"Cormorant Unicase", serif',
    serifFamily: BASE_SERIF,
    sansFamily: BASE_SANS,
    googleFamilies: ["Cormorant+Unicase:wght@400;600;700"],
    previewSizeClass: "text-lg",
  },
  {
    id: "bodoni-moda",
    label: "16 · High-Contrast Magazine",
    subtitle: "Bodoni Moda · Crimson Pro · Montserrat",
    category: "editorial",
    displayFamily: '"Bodoni Moda", serif',
    serifFamily: '"Crimson Pro", serif',
    sansFamily: '"Montserrat", system-ui, sans-serif',
    googleFamilies: [
      "Bodoni+Moda:wght@400;600;700",
      CRIMSON_PRO_SPEC,
      MONTSERRAT_SPEC,
    ],
    previewSizeClass: "text-lg",
  },

  // Modern (4)
  {
    id: "syne",
    label: "17 · Avant-Garde Studio",
    subtitle: "Syne · Cormorant · Space Grotesk",
    category: "modern",
    displayFamily: '"Syne", sans-serif',
    serifFamily: BASE_SERIF,
    sansFamily: '"Space Grotesk", system-ui, sans-serif',
    googleFamilies: ["Syne:wght@500;600;700", SPACE_GROTESK_SPEC],
    previewSizeClass: "text-lg",
  },
  {
    id: "oswald",
    label: "18 · Condensed Poster Ink",
    subtitle: "Oswald · Lora · Inter",
    category: "modern",
    displayFamily: '"Oswald", sans-serif',
    serifFamily: '"Lora", serif',
    sansFamily: BASE_SANS,
    googleFamilies: ["Oswald:wght@400;500;600", LORA_SPEC],
    previewSizeClass: "text-lg",
  },
  {
    id: "bebas-neue",
    label: "19 · Bold Monolith Display",
    subtitle: "Bebas Neue · Crimson Pro · Jakarta",
    category: "modern",
    displayFamily: '"Bebas Neue", sans-serif',
    serifFamily: '"Crimson Pro", serif',
    sansFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    googleFamilies: ["Bebas+Neue", CRIMSON_PRO_SPEC, JAKARTA_SPEC],
    previewSizeClass: "text-xl",
  },
  {
    id: "medieval-sharp",
    label: "20 · Nordic Rune & Dagger",
    subtitle: "MedievalSharp · EB Garamond · Inter",
    category: "modern",
    displayFamily: '"MedievalSharp", serif',
    serifFamily: '"EB Garamond", serif',
    sansFamily: BASE_SANS,
    googleFamilies: ["MedievalSharp", EB_GARAMOND_SPEC],
    previewSizeClass: "text-lg",
  },
];

export function getFontStyleById(
  id: string | null | undefined
): FontStyleOption {
  const found = FONT_STYLES.find((style) => style.id === id);
  return found ?? FONT_STYLES[0];
}

export function buildGoogleFontsHref(families: string[]): string | null {
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const raw of families) {
    const family = raw.trim();
    if (!family || seen.has(family)) continue;
    seen.add(family);
    unique.push(family);
  }
  if (unique.length === 0) return null;
  const query = unique.map((family) => `family=${family}`).join("&");
  return `https://fonts.googleapis.com/css2?${query}&display=swap`;
}

export function getAllGoogleFontFamilies(): string[] {
  const all: string[] = [];
  const seen = new Set<string>();
  for (const style of FONT_STYLES) {
    for (const family of style.googleFamilies) {
      if (!family || seen.has(family)) continue;
      seen.add(family);
      all.push(family);
    }
  }
  return all;
}
