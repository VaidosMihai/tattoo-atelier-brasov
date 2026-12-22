"use client";

import { Check, Type, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildGoogleFontsHref,
  DEFAULT_FONT_STYLE_ID,
  FONT_STYLE_STORAGE_KEY,
  FONT_STYLES,
  type FontCategory,
  type FontStyleOption,
  getAllGoogleFontFamilies,
  getFontStyleById,
} from "@/lib/font-styles";
import type { Locale } from "@/lib/i18n/config";

type FilterCategory = "all" | FontCategory;

const FILTER_TABS: Array<{ id: FilterCategory; ro: string; en: string }> = [
  { id: "all", ro: "Toate", en: "All" },
  { id: "gothic", ro: "Gothic", en: "Gothic" },
  { id: "script", ro: "Script", en: "Script" },
  { id: "editorial", ro: "Editorial", en: "Editorial" },
  { id: "modern", ro: "Modern", en: "Modern" },
];

function ensureStylesheet(id: string, href: string | null) {
  if (!href || typeof document === "undefined") return;
  const selector = `link[data-bobiink-font-sheet="${id}"]`;
  if (document.head.querySelector(selector)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.setAttribute("data-bobiink-font-sheet", id);
  document.head.appendChild(link);
}

function applyFontPreset(option: FontStyleOption) {
  if (typeof document === "undefined") return;
  ensureStylesheet(
    `preset-${option.id}`,
    buildGoogleFontsHref(option.googleFamilies)
  );
  document.documentElement.setAttribute("data-font-style", option.id);
  document.documentElement.style.setProperty(
    "--font-display",
    option.displayFamily
  );
  document.documentElement.style.setProperty("--font-serif", option.serifFamily);
  document.documentElement.style.setProperty("--font-sans", option.sansFamily);
}

export function FontStyleSwitcher({ locale = "ro" }: { locale?: Locale }) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>(DEFAULT_FONT_STYLE_ID);
  const [filter, setFilter] = useState<FilterCategory>("all");
  const containerRef = useRef<HTMLDivElement>(null);
  const isEn = locale === "en";

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FONT_STYLE_STORAGE_KEY);
      if (saved) {
        const option = getFontStyleById(saved);
        setActiveId(option.id);
        if (option.id !== DEFAULT_FONT_STYLE_ID) {
          applyFontPreset(option);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    document.documentElement.setAttribute(
      "data-font-style",
      DEFAULT_FONT_STYLE_ID
    );
  }, []);

  useEffect(() => {
    if (!open) return;

    ensureStylesheet(
      "all-previews",
      buildGoogleFontsHref(getAllGoogleFontFamilies())
    );

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const filteredStyles = useMemo(
    () =>
      filter === "all"
        ? FONT_STYLES
        : FONT_STYLES.filter((style) => style.category === filter),
    [filter]
  );

  function selectStyle(option: FontStyleOption) {
    setActiveId(option.id);
    applyFontPreset(option);
    try {
      window.localStorage.setItem(FONT_STYLE_STORAGE_KEY, option.id);
    } catch {
      // ignore storage errors
    }
    setOpen(false);
  }

  const current = getFontStyleById(activeId);

  return (
    <div
      ref={containerRef}
      className={`fixed bottom-[max(4.5rem,calc(env(safe-area-inset-bottom)+3.75rem))] left-5 ${
        open ? "z-[60]" : "z-50"
      }`}
    >
      {open && (
        <div
          data-testid="font-style-menu"
          role="menu"
          aria-label={
            isEn ? "Font and text style selector" : "Selector stil font și text"
          }
          className="mb-2 flex max-h-[min(70dvh,calc(100dvh-8.5rem))] w-[min(320px,calc(100vw-2.5rem))] flex-col overflow-hidden border border-metallic-700 bg-obsidian-950/95 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.9)] backdrop-blur-md"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-metallic-800 px-2 pb-2 pt-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0a065]">
              {isEn
                ? `Font & Text Style (${FONT_STYLES.length})`
                : `Stil Font & Text (${FONT_STYLES.length})`}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={isEn ? "Close font selector" : "Închide"}
              className="border border-metallic-800 p-1 text-metallic-300 transition hover:border-metallic-500 hover:text-metallic-50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            role="group"
            aria-label={isEn ? "Filter font categories" : "Filtrare categorii fonturi"}
            className="mt-1.5 flex shrink-0 flex-wrap gap-1 border-b border-metallic-800/80 pb-2"
          >
            {FILTER_TABS.map((tab) => {
              const isSelected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setFilter(tab.id)}
                  className={`border px-2 py-1 text-[10px] font-medium uppercase tracking-wider transition ${
                    isSelected
                      ? "border-[#d97b3e]/80 bg-[#c86b32]/20 text-[#ffd0a8]"
                      : "border-metallic-800 bg-obsidian-900 text-metallic-300 hover:border-metallic-600 hover:text-metallic-100"
                  }`}
                >
                  {isEn ? tab.en : tab.ro}
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain pr-1">
            {filteredStyles.map((style) => {
              const isSelected = style.id === activeId;
              return (
                <button
                  key={style.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => selectStyle(style)}
                  className={`flex items-center justify-between border px-2.5 py-1.5 text-left transition ${
                    isSelected
                      ? "border-[#d97b3e]/70 bg-obsidian-800 text-metallic-50"
                      : "border-transparent bg-transparent text-metallic-200 hover:border-metallic-700 hover:bg-obsidian-850 hover:text-metallic-50"
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-medium tracking-wide">
                      {style.label}
                    </div>
                    <div
                      style={{ fontFamily: style.displayFamily }}
                      className={`mt-0.5 leading-tight text-metallic-50 ${style.previewSizeClass}`}
                    >
                      Bobiink • Brașov
                    </div>
                    <div
                      style={{ fontFamily: style.sansFamily }}
                      className="mt-0.5 text-[10px] text-metallic-400"
                    >
                      {style.subtitle}
                    </div>
                  </div>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[#f0a065]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        data-testid="font-style-trigger"
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={
          isEn
            ? `Switch font style (${current.label})`
            : `Schimbă stilul fontului (${current.label})`
        }
        className="inline-flex max-w-[calc(100vw-2.5rem)] items-center gap-2 rounded-full border border-metallic-700 bg-obsidian-950/95 px-3.5 py-2 text-[11px] font-medium tracking-wide text-metallic-100 shadow-[0_12px_30px_rgba(0,0,0,0.8)] backdrop-blur-md transition hover:border-[#d97b3e]/70 hover:text-[#ffd0a8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e89860]"
      >
        <Type className="h-3.5 w-3.5 shrink-0 text-[#f0a065]" aria-hidden="true" />
        <span className="max-w-[calc(100vw-7rem)] truncate sm:max-w-none">
          {current.label}
        </span>
      </button>
    </div>
  );
}
