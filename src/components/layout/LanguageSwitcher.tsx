"use client";

import { Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LOCALE_COOKIE_NAME, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function LanguageSwitcher({
  locale,
  compact = false,
}: {
  locale: Locale;
  compact?: boolean;
}) {
  const router = useRouter();
  const [switching, setSwitching] = useState(false);
  const dict = getDictionary(locale);

  async function selectLocale(nextLocale: Locale) {
    if (nextLocale === locale || switching) return;
    setSwitching(true);
    try {
      document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div
      role="group"
      aria-label={dict.langSwitcher.ariaLabel}
      className="inline-flex shrink-0 items-center border border-metallic-800 bg-obsidian-900"
    >
      {!compact && (
        <span
          aria-hidden="true"
          className="hidden items-center pl-2.5 pr-1 text-metallic-400 sm:inline-flex"
        >
          <Globe className="h-3.5 w-3.5" />
        </span>
      )}
      {(["ro", "en"] as const).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            disabled={switching}
            aria-pressed={active}
            onClick={() => selectLocale(code)}
            className={`whitespace-nowrap px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-metallic-300 ${
              active
                ? "bg-metallic-50 text-obsidian-950"
                : "text-metallic-300 hover:bg-obsidian-800 hover:text-metallic-50"
            }`}
          >
            {code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
