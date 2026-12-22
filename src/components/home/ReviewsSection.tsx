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
}: {
  reviews: Review[];
  locale: Locale;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dict = getDictionary(locale);

  const lightboxItems = useMemo<LightboxItem[]>(() => {
    const items: LightboxItem[] = [];
    for (const r of reviews) {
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
  }, [reviews, locale, dict.lightbox.reviewFallbackCategory]);

  return (
    <section
      id="recenzii"
      className="border-b border-metallic-800/70 bg-obsidian-950 py-12 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
            {dict.reviews.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
            {dict.reviews.heading}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-metallic-400">
            {dict.reviews.subheading}
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => {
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
                className="metallic-surface flex flex-col justify-between p-5 sm:p-7"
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
