"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { LightboxItem } from "./LightboxModal";
import { StyleGrid } from "./StyleGrid";

interface CategoryTab {
  id: string;
  name: string;
  slug: string;
}

export function PortfolioFilterGallery({
  categories,
  works,
  locale,
}: {
  categories: CategoryTab[];
  works: LightboxItem[];
  locale: Locale;
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const dict = getDictionary(locale);

  const filtered = useMemo(() => {
    if (selectedSlug === "all") return works;
    return works.filter((w) => w.styleSlug === selectedSlug);
  }, [works, selectedSlug]);

  return (
    <div>
      <div
        role="group"
        aria-label={dict.portfolio.filterGroupLabel}
        className="mb-10 flex flex-wrap gap-2.5"
      >
        <button
          type="button"
          aria-pressed={selectedSlug === "all"}
          onClick={() => setSelectedSlug("all")}
          className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition ${
            selectedSlug === "all"
              ? "border-metallic-200 bg-metallic-50 text-obsidian-950"
              : "border-metallic-800 bg-obsidian-900 text-metallic-300 hover:border-metallic-500"
          }`}
        >
          {dict.portfolio.filterAll} ({works.length})
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={selectedSlug === cat.slug}
            onClick={() => setSelectedSlug(cat.slug)}
            className={`border px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition ${
              selectedSlug === cat.slug
                ? "border-metallic-200 bg-metallic-50 text-obsidian-950"
                : "border-metallic-800 bg-obsidian-900 text-metallic-300 hover:border-metallic-500"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <StyleGrid items={filtered} locale={locale} />
    </div>
  );
}
