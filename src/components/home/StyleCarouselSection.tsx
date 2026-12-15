"use client";

import type { StyleCategory } from "@prisma/client";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

interface CategoryWithCount extends StyleCategory {
  _count?: { works: number };
}

export function StyleCarouselSection({
  categories,
  locale,
}: {
  categories: CategoryWithCount[];
  locale: Locale;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dict = getDictionary(locale);

  function scrollByCard(direction: "prev" | "next") {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  }

  return (
    <section
      id="portofoliu"
      className="border-b border-metallic-800/70 bg-obsidian-950 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              {dict.portfolio.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              {dict.portfolio.heading}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-metallic-400">
              {dict.portfolio.subheading}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollByCard("prev")}
              aria-label={dict.portfolio.scrollLeft}
              className="flex h-11 w-11 items-center justify-center border border-metallic-700 bg-obsidian-900 text-metallic-200 transition hover:border-metallic-300"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("next")}
              aria-label={dict.portfolio.scrollRight}
              className="flex h-11 w-11 items-center justify-center border border-metallic-700 bg-obsidian-900 text-metallic-200 transition hover:border-metallic-300"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          role="region"
          aria-label={dict.portfolio.carouselLabel}
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4"
        >
          {categories.map((cat, idx) => {
            const name = localize(cat.name, cat.nameEn, locale);
            const shortDescription = localize(
              cat.shortDescription,
              cat.shortDescriptionEn,
              locale
            );
            const worksCount = cat._count?.works ?? 0;

            return (
              <Link
                key={cat.id}
                href={`/portofoliu/${cat.slug}`}
                className="group relative w-[78vw] shrink-0 snap-start overflow-hidden border border-metallic-800 bg-obsidian-900 metallic-card-hover sm:w-[320px] lg:w-[340px]"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-obsidian-950">
                  <img
                    src={cat.coverImageUrl}
                    alt={`${dict.portfolio.styleAltPrefix} ${name}`}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.24em] text-metallic-400">
                    <span>0{idx + 1}</span>
                    <span>
                      {worksCount}{" "}
                      {worksCount === 1
                        ? dict.portfolio.workSingular
                        : dict.portfolio.workPlural}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl text-metallic-50">
                    {name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-metallic-300">
                    {shortDescription}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-metallic-200 transition group-hover:translate-x-1">
                    {dict.portfolio.openGallery}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-8 flex justify-end">
          <Link
            href="/portofoliu"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-metallic-300 transition hover:text-metallic-50"
          >
            {dict.portfolio.viewFullPortfolio}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
