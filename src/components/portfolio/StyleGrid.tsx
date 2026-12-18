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
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
            <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-metallic-700/80 bg-obsidian-950/75 text-metallic-300 opacity-0 transition group-hover:opacity-100">
              <Expand className="h-4 w-4" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5">
              {item.styleName && (
                <p className="text-[10px] uppercase tracking-[0.22em] text-metallic-400">
                  {item.styleName}
                </p>
              )}
              <h3 className="mt-1 font-display text-base text-metallic-50">
                {item.title}
              </h3>
              {item.bodyZone && (
                <p className="mt-1 text-xs text-metallic-400">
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
