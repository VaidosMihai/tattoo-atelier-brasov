"use client";

import { Expand } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LightboxModal, type LightboxItem } from "./LightboxModal";

export function StyleGrid({
  items,
  locale,
}: {
  items: LightboxItem[];
  locale: Locale;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dict = getDictionary(locale);

  if (items.length === 0) {
    return (
      <div className="border border-metallic-800 bg-obsidian-850 p-10 text-center">
        <p className="text-sm text-metallic-400">{dict.portfolio.emptyGrid}</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            data-cursor="view"
            onClick={() => setActiveIndex(idx)}
            className="group relative overflow-hidden border border-metallic-800 bg-obsidian-850 text-left metallic-card-hover focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-metallic-300"
          >
            <div className="aspect-[3/4] w-full overflow-hidden bg-obsidian-950">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/15 to-transparent opacity-85 transition group-hover:opacity-95" />
            <div className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center border border-metallic-700/80 bg-obsidian-950/80 text-metallic-200 opacity-80 transition sm:right-3 sm:top-3 sm:h-8 sm:w-8 sm:opacity-0 sm:group-hover:opacity-100">
              <Expand className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5">
              {item.styleName && (
                <p className="text-[10px] uppercase tracking-[0.22em] text-metallic-400">
                  {item.styleName}
                </p>
              )}
              <h3 className="mt-1 font-display text-sm leading-snug text-metallic-50 sm:text-base">
                {item.title}
              </h3>
              {item.bodyZone && (
                <p className="mt-0.5 text-[11px] text-metallic-400 sm:mt-1 sm:text-xs">
                  {item.bodyZone}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      <LightboxModal
        items={items}
        activeIndex={activeIndex}
        locale={locale}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </>
  );
}
