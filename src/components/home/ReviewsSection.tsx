"use client";

import type { Review } from "@prisma/client";
import { Expand, Star } from "lucide-react";
import { useMemo, useState } from "react";
import {
  LightboxModal,
  type LightboxItem,
} from "@/components/portfolio/LightboxModal";

export function ReviewsSection({ reviews }: { reviews: Review[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const lightboxItems = useMemo<LightboxItem[]>(() => {
    return reviews
      .filter((r) => Boolean(r.tattooImageUrl))
      .map((r) => ({
        id: r.id,
        title: `${r.clientName}${r.styleLabel ? ` — ${r.styleLabel}` : ""}`,
        description: r.content,
        imageUrl: r.tattooImageUrl,
        styleName: r.styleLabel || "Recenzie client",
        isDemoPlaceholder: r.isDemoPlaceholder,
      }));
  }, [reviews]);

  return (
    <section
      id="recenzii"
      className="border-b border-metallic-800/70 bg-obsidian-950 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
            Experiența Clienților
          </p>
          <h2 className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
            Recenzii
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-metallic-400">
            Mărturiile reale ale clienților pot fi adăugate și actualizate
            oricând din panoul de administrare. Cardurile demonstrative sunt
            marcate explicit ca exemplu.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => {
            const imgIndex = lightboxItems.findIndex((i) => i.id === review.id);

            return (
              <article
                key={review.id}
                className="metallic-surface flex flex-col justify-between p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      role="img"
                      className="flex items-center gap-1"
                      aria-label={`Rating ${review.rating} din 5 stele`}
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
                        Exemplu demonstrativ
                      </span>
                    )}
                  </div>

                  <p className="mt-5 font-serif text-lg leading-relaxed text-metallic-200">
                    „{review.content}”
                  </p>
                </div>

                <div className="mt-6 border-t border-metallic-800/80 pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-metallic-100">
                        {review.clientName}
                      </p>
                      {review.styleLabel && (
                        <p className="mt-0.5 text-xs uppercase tracking-wider text-metallic-400">
                          {review.styleLabel}
                        </p>
                      )}
                    </div>

                    {review.tattooImageUrl && imgIndex >= 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveIndex(imgIndex)}
                        aria-label={`Deschide fotografia tatuajului pentru ${review.clientName}`}
                        className="group relative h-14 w-14 shrink-0 overflow-hidden border border-metallic-700"
                      >
                        <img
                          src={review.tattooImageUrl}
                          alt={`Tatuaj ${review.clientName}`}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                          <Expand className="h-3.5 w-3.5 text-white" />
                        </span>
                      </button>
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
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </section>
  );
}
