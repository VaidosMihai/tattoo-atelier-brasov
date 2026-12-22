"use client";

import type { Review } from "@prisma/client";
import { Expand, Star } from "lucide-react";
import { useMemo, useState } from "react";
import {
  LightboxModal,
  type LightboxItem,
} from "@/components/portfolio/LightboxModal";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { parseReviewPhotos } from "@/lib/validation/review-invite";

export function ReviewsSection({
  reviews,
  locale,
  compact = false,
}: {
  reviews: Review[];
  locale: Locale;
  compact?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const dict = getDictionary(locale);

  const visibleReviews =
    compact && !expanded ? reviews.slice(0, 3) : reviews;
  const hasMore = compact && reviews.length > 3;

  const lightboxItems = useMemo<LightboxItem[]>(() => {
    const items: LightboxItem[] = [];
    for (const r of visibleReviews) {
      const photos = parseReviewPhotos(r.tattooImageUrl, r.photosJson);
      if (photos.length === 0) continue;
      const cName = localize(r.clientName, r.clientNameEn, locale);
      const sLabel = localize(r.styleLabel, r.styleLabelEn, locale);
      const content = localize(r.content, r.contentEn, locale);
      photos.forEach((photoUrl, photoIdx) => {
        items.push({
          id: `${r.id}:${photoIdx}`,
          title: `${cName}${sLabel ? ` — ${sLabel}` : ""}`,
          description: content,
          imageUrl: photoUrl,
          styleName: sLabel || dict.lightbox.reviewFallbackCategory,
          isDemoPlaceholder: r.isDemoPlaceholder,
        });
      });
    }
    return items;
  }, [visibleReviews, locale, dict.lightbox.reviewFallbackCategory]);

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section
      id="recenzii"
      className="overflow-x-clip border-b border-metallic-800/70 bg-obsidian-950 py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              {dict.reviews.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl text-metallic-50 sm:text-4xl">
              {dict.reviews.heading}
            </h2>
            {!compact && (
              <p className="mt-3 text-sm leading-relaxed text-metallic-400">
                {dict.reviews.subheading}
              </p>
            )}
          </div>

          {hasMore && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center self-start border border-metallic-700 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-metallic-200 transition hover:border-metallic-300 hover:text-metallic-50 sm:self-auto"
            >
              {expanded
                ? dict.homeHub.reviewsShowLess
                : `${dict.homeHub.reviewsShowAllPrefix} (${reviews.length})`}
            </button>
          )}
        </div>

        <div
          className={
            compact && !expanded
              ? "-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0"
              : "mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          }
        >
          {visibleReviews.map((review) => {
            const cName = localize(review.clientName, review.clientNameEn, locale);
            const sLabel = localize(review.styleLabel, review.styleLabelEn, locale);
            const content = localize(review.content, review.contentEn, locale);
            const photos = parseReviewPhotos(
              review.tattooImageUrl,
              review.photosJson
            );

            return (
              <article
                key={review.id}
                className={`metallic-surface flex flex-col justify-between p-5 sm:p-6 ${
                  compact && !expanded
                    ? "w-[84vw] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      role="img"
                      className="flex items-center gap-1"
                      aria-label={`${dict.reviews.ratingPrefix} ${review.rating} ${dict.reviews.ratingOutOf}`}
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          aria-hidden="true"
                          className={`h-4 w-4 ${
                            idx < review.rating
                              ? "fill-metallic-200 text-metallic-200"
                              : "text-metallic-700"
                          }`}
                        />
                      ))}
                    </div>

                    {review.isDemoPlaceholder && (
                      <span className="border border-metallic-700 bg-obsidian-950 px-2.5 py-0.5 text-[10px] uppercase tracking-widest text-metallic-400">
                        {dict.reviews.demoBadge}
                      </span>
                    )}
                  </div>

                  <p className="mt-5 font-serif text-lg leading-relaxed text-metallic-200">
                    „{content}”
                  </p>
                </div>

                <div className="mt-6 border-t border-metallic-800/80 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-metallic-100">
                        {cName}
                      </p>
                      {sLabel && (
                        <p className="mt-0.5 text-xs uppercase tracking-wider text-metallic-400">
                          {sLabel}
                        </p>
                      )}
                    </div>

                    {photos.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        {photos.map((photoUrl, photoIdx) => {
                          const imgIndex = lightboxItems.findIndex(
                            (i) => i.id === `${review.id}:${photoIdx}`
                          );
                          if (imgIndex < 0) return null;
                          return (
                            <button
                              key={`${review.id}:${photoIdx}`}
                              type="button"
                              onClick={() => setActiveIndex(imgIndex)}
                              aria-label={`${dict.reviews.openPhotoPrefix} ${cName}${
                                photos.length > 1 ? ` (${photoIdx + 1})` : ""
                              }`}
                              className="group relative h-14 w-14 shrink-0 overflow-hidden border border-metallic-700"
                            >
                              <img
                                src={photoUrl}
                                alt={`${dict.reviews.photoAltPrefix} ${cName}`}
                                className="h-full w-full object-cover transition group-hover:scale-105"
                              />
                              <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                                <Expand className="h-3.5 w-3.5 text-white" />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <LightboxModal
        items={lightboxItems}
        activeIndex={activeIndex}
        locale={locale}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </section>
  );
}
