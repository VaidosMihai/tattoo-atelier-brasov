"use client";

import { RotateCcw, Sparkles, X } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { MotionFlagKey } from "@/lib/motion-pack";
import { useMotionPack } from "./MotionPackProvider";

const FEATURE_LIST: Array<{
  key: MotionFlagKey;
  ro: string;
  en: string;
}> = [
  { key: "heroInk", ro: "Fum & Tuș Hero (Canvas)", en: "Hero Ink Smoke (Canvas)" },
  { key: "marquee", ro: "Bandă Infinită (Marquee)", en: "Infinite Marquee Strip" },
  { key: "scrollDivider", ro: "Linie Gotică la Scroll", en: "Scroll-Drawn Divider" },
  { key: "spotlight", ro: "Spotlight & Buton Magnetic", en: "Card Spotlight & Magnet" },
  { key: "parallax", ro: "Parallax Foto + Titluri", en: "Photo Parallax & Rise" },
  { key: "preloader", ro: "Cortină Intro Bobiink", en: "Bobiink Intro Curtain" },
  { key: "cursor", ro: "Cursor Ink Interactiv", en: "Interactive Ink Cursor" },
  { key: "whatsapp", ro: "Buton Rapid WhatsApp", en: "Floating WhatsApp CTA" },
];

export function MotionPreviewDock({ locale }: { locale: Locale }) {
  const {
    flags,
    prefersReducedMotion,
    setFlag,
    setAll,
    triggerPreloaderReplay,
  } = useMotionPack();
  const [open, setOpen] = useState(false);

  const activeCount = Object.values(flags).filter(Boolean).length;
  const isEn = locale === "en";

  return (
    <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-5 z-50">
      {open && (
        <div
          role="dialog"
          aria-label={isEn ? "Visual FX preview controls" : "Control previzualizare efecte"}
          className="mb-3 w-[min(320px,calc(100vw-2.5rem))] border border-metallic-700 bg-obsidian-950/95 p-4 text-metallic-100 shadow-[0_24px_60px_rgba(0,0,0,0.9)] backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-metallic-800 pb-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0a065]">
                {isEn ? "Preview Mode" : "Mod Probă FX"}
              </p>
              <p className="text-xs text-metallic-300">
                {activeCount} / {FEATURE_LIST.length}{" "}
                {isEn ? "active" : "active"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={isEn ? "Close FX panel" : "Închide panoul FX"}
              className="border border-metallic-800 p-1.5 text-metallic-300 hover:border-metallic-500 hover:text-metallic-50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {prefersReducedMotion && (
            <p className="mt-2.5 border border-metallic-800 bg-obsidian-900 px-2.5 py-1.5 text-[11px] text-metallic-300">
              {isEn
                ? "System reduced-motion preference is active."
                : "Setarea de sistem „reduced motion” este activă."}
            </p>
          )}

          <div className="mt-3 space-y-2">
            {FEATURE_LIST.map((item) => {
              const checked = flags[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() => setFlag(item.key, !checked)}
                  className="flex w-full items-center justify-between gap-3 border border-metallic-800/80 bg-obsidian-900/80 px-3 py-2 text-left text-xs transition hover:border-metallic-600"
                >
                  <span className="text-metallic-100">
                    {isEn ? item.en : item.ro}
                  </span>
                  <span
                    className={`shrink-0 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      checked
                        ? "bg-[#f0a065] text-obsidian-950"
                        : "bg-obsidian-950 text-metallic-400"
                    }`}
                  >
                    {checked ? "ON" : "OFF"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3.5 flex flex-wrap gap-2 border-t border-metallic-800 pt-3">
            <button
              type="button"
              onClick={triggerPreloaderReplay}
              className="inline-flex items-center gap-1.5 border border-metallic-700 bg-obsidian-900 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-100 hover:border-metallic-400"
            >
              <RotateCcw className="h-3 w-3" />
              {isEn ? "Replay Intro" : "Re-rulează Intro"}
            </button>
            <button
              type="button"
              onClick={() => setAll(false)}
              className="border border-metallic-700 bg-obsidian-900 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-200 hover:border-metallic-400"
            >
              {isEn ? "All Off" : "Fără FX"}
            </button>
            <button
              type="button"
              onClick={() => setAll(true)}
              className="border border-metallic-200 bg-metallic-50 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-obsidian-950 hover:bg-metallic-200"
            >
              {isEn ? "All On" : "Toate FX"}
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={isEn ? "Toggle visual FX preview panel" : "Panou efecte vizuale de probă"}
        className="inline-flex items-center gap-2 rounded-full border border-[#d97b3e]/70 bg-obsidian-950/95 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f0a065] shadow-[0_12px_30px_rgba(0,0,0,0.8)] backdrop-blur-md transition hover:border-[#e89860] hover:text-[#ffd0a8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e89860]"
      >
        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>FX</span>
        <span className="text-[10px] text-metallic-300">
          {activeCount}/{FEATURE_LIST.length}
        </span>
      </button>
    </div>
  );
}
