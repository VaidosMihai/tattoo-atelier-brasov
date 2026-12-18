"use client";

import type { Locale } from "@/lib/i18n/config";
import { useMotionPack } from "./MotionPackProvider";

const MARQUEE_ITEMS_RO = [
  "BOBIINK BRAȘOV",
  "REALISM & MICROREALISM",
  "FINE LINE",
  "BLACK & GREY",
  "BLACKWORK & GOTHIC",
  "CUSTOM DESIGNS",
  "PROGRAMĂRI ÎN ATELIER",
];

const MARQUEE_ITEMS_EN = [
  "BOBIINK BRAȘOV",
  "REALISM & MICROREALISM",
  "FINE LINE",
  "BLACK & GREY",
  "BLACKWORK & GOTHIC",
  "CUSTOM DESIGNS",
  "PRIVATE STUDIO SESSIONS",
];

export function KineticMarquee({ locale }: { locale: Locale }) {
  const { flags } = useMotionPack();
  if (!flags.marquee) return null;

  const items = locale === "en" ? MARQUEE_ITEMS_EN : MARQUEE_ITEMS_RO;

  const strip = (prefix: string) => (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {items.map((text, idx) => (
        <span
          key={`${prefix}-${idx}`}
          className="inline-flex items-center gap-8 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.28em] text-metallic-300"
        >
          <span>{text}</span>
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rotate-45 bg-[#f0a065]/90"
          />
        </span>
      ))}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-b border-metallic-800/70 bg-obsidian-950 py-3.5 select-none"
    >
      <div className="bobiink-marquee-track">
        {strip("a")}
        {strip("b")}
      </div>
    </div>
  );
}
