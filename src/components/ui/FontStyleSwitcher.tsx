"use client";

import { Check, Type, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";

type FontStyleId = "pirata" | "italianno" | "alex-brush" | "blacksword";

interface FontStyleOption {
  id: FontStyleId;
  label: string;
  subtitle: string;
  previewClass: string;
}

const FONT_STYLES: FontStyleOption[] = [
  {
    id: "pirata",
    label: "11 · Dark Pirate Gothic",
    subtitle: "Pirata One · Cormorant · Inter",
    previewClass: "[font-family:var(--font-pirata),serif] text-lg",
  },
  {
    id: "italianno",
    label: "23 · Thin Italian Script",
    subtitle: "Italianno · Cormorant · Inter",
    previewClass: "[font-family:var(--font-italianno),cursive] text-xl",
  },
  {
    id: "alex-brush",
    label: "22 · Brush Script",
    subtitle: "Alex Brush · Cormorant · Inter",
    previewClass: "[font-family:var(--font-alex-brush),cursive] text-lg",
  },
  {
    id: "blacksword",
    label: "Blacksword Script",
    subtitle: "Blacksword · Cormorant · Inter",
    previewClass: "[font-family:var(--font-blacksword),cursive] text-lg",
  },
];

const STORAGE_KEY = "tattoo-font-style";

export function FontStyleSwitcher({ locale = "ro" }: { locale?: Locale }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<FontStyleId>("pirata");
  const containerRef = useRef<HTMLDivElement>(null);
  const isEn = locale === "en";

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as FontStyleId | null;
      if (saved && FONT_STYLES.some((s) => s.id === saved)) {
        setActive(saved);
        document.documentElement.setAttribute("data-font-style", saved);
        return;
      }
    } catch {
      // ignore storage errors
    }
    document.documentElement.setAttribute("data-font-style", "pirata");
  }, []);

  useEffect(() => {
    if (!open) return;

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

  function selectStyle(id: FontStyleId) {
    setActive(id);
    document.documentElement.setAttribute("data-font-style", id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore storage errors
    }
    setOpen(false);
  }

  const current = FONT_STYLES.find((s) => s.id === active) ?? FONT_STYLES[0];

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
          aria-label={isEn ? "Font style selector" : "Selector stil font"}
          className="mb-2 flex max-h-[min(70dvh,calc(100dvh-8.5rem))] w-[min(300px,calc(100vw-2.5rem))] flex-col overflow-hidden border border-metallic-700 bg-obsidian-950/95 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.9)] backdrop-blur-md"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-metallic-800 px-2 pb-2 pt-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0a065]">
              {isEn
                ? `Font Style (${FONT_STYLES.length})`
                : `Stil Font (${FONT_STYLES.length})`}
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
          <div className="mt-1.5 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain">
            {FONT_STYLES.map((style) => {
              const isSelected = style.id === active;
              return (
                <button
                  key={style.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => selectStyle(style.id)}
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
                      className={`mt-0.5 leading-tight text-metallic-50 ${style.previewClass}`}
                    >
                      Bobiink • Brașov
                    </div>
                    <div className="mt-0.5 text-[10px] text-metallic-400">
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
