"use client";

import { useEffect, useState } from "react";
import { Type, Check, X } from "lucide-react";

type FontStyleId = "pirata" | "italianno" | "alex-brush";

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
    previewClass: "[font-family:var(--font-pirata),serif] text-xl",
  },
  {
    id: "italianno",
    label: "23 · Thin Italian Script",
    subtitle: "Italianno · Cormorant · Inter",
    previewClass: "[font-family:var(--font-italianno),cursive] text-2xl",
  },
  {
    id: "alex-brush",
    label: "22 · Brush Script",
    subtitle: "Alex Brush · Cormorant · Inter",
    previewClass: "[font-family:var(--font-alex-brush),cursive] text-xl",
  },
];

const STORAGE_KEY = "tattoo-font-style";

export function FontStyleSwitcher() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<FontStyleId>("pirata");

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
    <div className="fixed bottom-4 left-4 z-50">
      {open && (
        <div
          role="menu"
          aria-label="Selector stil font"
          className="mb-2 w-72 rounded-xl border border-metallic-700/80 bg-obsidian-900/95 p-2 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-metallic-800 px-2 pb-2 pt-1">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-metallic-400">
              Stil Font
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Închide"
              className="rounded p-1 text-metallic-400 transition hover:bg-obsidian-800 hover:text-metallic-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 flex flex-col gap-1">
            {FONT_STYLES.map((style) => {
              const isSelected = style.id === active;
              return (
                <button
                  key={style.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => selectStyle(style.id)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition ${
                    isSelected
                      ? "border-metallic-400/70 bg-obsidian-800 text-metallic-50"
                      : "border-transparent bg-transparent text-metallic-300 hover:border-metallic-700 hover:bg-obsidian-850 hover:text-metallic-100"
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-medium tracking-wide">
                      {style.label}
                    </div>
                    <div className={`mt-0.5 leading-tight text-metallic-100 ${style.previewClass}`}>
                      Tattoo Atelier Brasov
                    </div>
                    <div className="mt-0.5 text-[10px] text-metallic-500">
                      {style.subtitle}
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0 text-metallic-200" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-metallic-700/90 bg-obsidian-900/90 px-3.5 py-2 text-xs font-medium text-metallic-100 shadow-xl backdrop-blur-md transition hover:border-metallic-400 hover:bg-obsidian-800"
      >
        <Type className="h-3.5 w-3.5 text-metallic-300" />
        <span className="max-w-[160px] truncate">{current.label}</span>
      </button>
    </div>
  );
}
