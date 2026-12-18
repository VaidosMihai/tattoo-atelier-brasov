"use client";

import { MessageCircle } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { buildWhatsAppHref } from "@/lib/motion-pack";
import { useMotionPack } from "./MotionPackProvider";

export function WhatsAppFloat({
  phone,
  locale,
}: {
  phone: string;
  locale: Locale;
}) {
  const { flags } = useMotionPack();
  if (!flags.whatsapp) return null;

  const href = buildWhatsAppHref(phone, locale);
  if (!href) return null;

  const ariaLabel =
    locale === "en"
      ? "Chat on WhatsApp for booking"
      : "Scrie pe WhatsApp pentru programare";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-50 inline-flex items-center gap-2 rounded-full border border-emerald-500/60 bg-obsidian-950/95 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300 shadow-[0_12px_30px_rgba(0,0,0,0.75)] backdrop-blur-md transition hover:border-emerald-400 hover:bg-emerald-950/90 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
