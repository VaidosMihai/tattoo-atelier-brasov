"use client";

import type { StyleCategory } from "@prisma/client";
import { ArrowRight, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Link from "next/link";
import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  computeCenteredScrollLeft,
  findClosestSlideIndex,
  normalizeIndex,
} from "@/components/home/styleCarouselGeometry";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

interface CategoryWithCount extends StyleCategory {
  _count?: { works: number };
}

function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

export function StyleCarouselSection({
  categories,
  locale,
}: {
  categories: CategoryWithCount[];
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const count = categories.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const suppressClickRef = useRef(false);
  const scrollRafRef = useRef<number | null>(null);
  const programmaticScrollUntilRef = useRef(0);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const safeActiveIndex = normalizeIndex(activeIndex, count);
  const activeCategory = count > 0 ? categories[safeActiveIndex] : null;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  const scrollToIndex = useCallback(
    (targetIndex: number, behaviorOverride?: ScrollBehavior) => {
      if (count <= 0) return;
      const nextIndex = normalizeIndex(targetIndex, count);
      setActiveIndex(nextIndex);

      const track = trackRef.current;
      const slide = slideRefs.current[nextIndex];
      if (!track || !slide) return;

      const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
      const nextLeft = computeCenteredScrollLeft(
        slide.offsetLeft,
        slide.offsetWidth,
        track.clientWidth,
        maxScrollLeft
      );

      const behavior =
        behaviorOverride ?? (prefersReducedMotion ? "auto" : "smooth");
      programmaticScrollUntilRef.current =
        Date.now() + (behavior === "smooth" ? 550 : 120);
      track.scrollTo({ left: nextLeft, behavior });
    },
    [count, prefersReducedMotion]
  );

  const step = useCallback(
    (direction: -1 | 1) => {
      if (count <= 1) return;
      scrollToIndex(safeActiveIndex + direction);
    },
    [count, safeActiveIndex, scrollToIndex]
  );

  useEffect(() => {
    if (count <= 1 || isPaused || isDragging || prefersReducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      scrollToIndex(safeActiveIndex + 1);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [count, isPaused, isDragging, prefersReducedMotion, safeActiveIndex, scrollToIndex]);

  function handleTrackScroll() {
    if (
      dragStateRef.current.active ||
      Date.now() < programmaticScrollUntilRef.current
    ) {
      return;
    }

    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const track = trackRef.current;
      if (!track || count <= 1) return;

      const centers = categories.map((_, idx) => {
        const slide = slideRefs.current[idx];
        return slide ? slide.offsetLeft + slide.offsetWidth / 2 : 0;
      });
      const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
      const nextIndex = findClosestSlideIndex(
        track.scrollLeft,
        track.clientWidth,
        maxScrollLeft,
        centers
      );
      setActiveIndex(nextIndex);
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    const track = trackRef.current;
    if (!track || count <= 1) return;

    // Preserve natural vertical page scrolling; convert Shift+wheel to horizontal scroll
    if (event.shiftKey && Math.abs(event.deltaY) > 0 && event.deltaX === 0) {
      event.preventDefault();
      track.scrollBy({
        left: event.deltaY,
        behavior: "auto",
      });
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // Let touch/pen devices use native horizontal swipe momentum and scroll-snap
    if (event.pointerType !== "mouse" || event.button > 0 || count <= 1) {
      return;
    }
    const track = trackRef.current;
    if (!track) return;

    dragStateRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
      moved: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    const track = trackRef.current;
    if (!track) return;

    const dx = event.clientX - state.startX;
    if (!state.moved && Math.abs(dx) > 8) {
      state.moved = true;
      setIsDragging(true);
    }
    if (state.moved) {
      track.scrollLeft = state.startScrollLeft - dx;
    }
  }

  function finishPointerDrag(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    const didMove = state.moved;
    dragStateRef.current = {
      active: false,
      pointerId: null,
      startX: 0,
      startScrollLeft: 0,
      moved: false,
    };
    setIsDragging(false);

    if (didMove) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 120);

      const track = trackRef.current;
      if (track) {
        const centers = categories.map((_, idx) => {
          const slide = slideRefs.current[idx];
          return slide ? slide.offsetLeft + slide.offsetWidth / 2 : 0;
        });
        const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
        const closest = findClosestSlideIndex(
          track.scrollLeft,
          track.clientWidth,
          maxScrollLeft,
          centers
        );
        scrollToIndex(closest);
      }
    }
  }

  function handleTrackClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopPropagation();
    }
  }

  const activeName = activeCategory
    ? localize(activeCategory.name, activeCategory.nameEn, locale)
    : "";
  const activeDescription = activeCategory
    ? localize(
        activeCategory.shortDescription,
        activeCategory.shortDescriptionEn,
        locale
      )
    : "";
  const activeWorksCount = activeCategory?._count?.works ?? 0;

  return (
    <section
      id="portofoliu"
      className="overflow-hidden border-b border-metallic-800/70 bg-obsidian-950 py-16 sm:py-20 lg:py-24"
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

          {count > 0 && (
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div
                data-testid="carousel-counter"
                className="inline-flex items-center border border-metallic-700 bg-obsidian-900/90 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-metallic-100"
              >
                {dict.portfolio.framePrefix} {padTwo(safeActiveIndex + 1)} /{" "}
                {padTwo(count)}
              </div>
              <p className="hidden text-[11px] uppercase tracking-[0.18em] text-metallic-400 sm:block">
                {dict.portfolio.dragHint}
              </p>
            </div>
          )}
        </div>
      </div>

      {count > 0 && activeCategory && (
        <>
          <div
            className="relative mt-8 w-full sm:mt-10"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={() => setIsPaused(false)}
          >
            {/* Mobile non-interactive edge fade vignettes */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-5 bg-gradient-to-r from-obsidian-950/90 to-transparent md:hidden"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-obsidian-950/90 to-transparent md:hidden"
            />

            {/* Desktop left edge gradient navigation area */}
            {count > 1 && (
              <button
                type="button"
                data-testid="carousel-nav-prev"
                onClick={() => step(-1)}
                aria-label={dict.portfolio.scrollLeft}
                className="group/nav absolute inset-y-0 left-0 z-20 hidden w-[min(14vw,185px)] cursor-pointer items-center justify-start bg-gradient-to-r from-obsidian-950 via-obsidian-950/75 via-45% to-transparent pl-5 transition-opacity duration-300 focus:outline-none md:flex lg:pl-8"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 -translate-x-2 scale-95 items-center justify-center rounded-full border border-metallic-500/75 bg-obsidian-950/85 text-metallic-50 opacity-0 shadow-[0_12px_32px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-300 ease-out group-hover/nav:translate-x-0 group-hover/nav:scale-100 group-hover/nav:border-[#f0a065]/80 group-hover/nav:text-[#ffd0a8] group-hover/nav:opacity-100 group-focus-visible/nav:translate-x-0 group-focus-visible/nav:scale-100 group-focus-visible/nav:opacity-100"
                >
                  <ChevronLeft className="h-5 w-5" />
                </span>
              </button>
            )}

            {/* Desktop right edge gradient navigation area */}
            {count > 1 && (
              <button
                type="button"
                data-testid="carousel-nav-next"
                onClick={() => step(1)}
                aria-label={dict.portfolio.scrollRight}
                className="group/nav absolute inset-y-0 right-0 z-20 hidden w-[min(14vw,185px)] cursor-pointer items-center justify-end bg-gradient-to-l from-obsidian-950 via-obsidian-950/75 via-45% to-transparent pr-5 transition-opacity duration-300 focus:outline-none md:flex lg:pr-8"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 translate-x-2 scale-95 items-center justify-center rounded-full border border-metallic-500/75 bg-obsidian-950/85 text-metallic-50 opacity-0 shadow-[0_12px_32px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-300 ease-out group-hover/nav:translate-x-0 group-hover/nav:scale-100 group-hover/nav:border-[#f0a065]/80 group-hover/nav:text-[#ffd0a8] group-hover/nav:opacity-100 group-focus-visible/nav:translate-x-0 group-focus-visible/nav:scale-100 group-focus-visible/nav:opacity-100"
                >
                  <ChevronRight className="h-5 w-5" />
                </span>
              </button>
            )}

            <div
              ref={trackRef}
              role="region"
              aria-label={dict.portfolio.carouselLabel}
              data-testid="portfolio-carousel-track"
              data-cursor="drag"
              tabIndex={0}
              onScroll={handleTrackScroll}
              onWheel={handleWheel}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishPointerDrag}
              onPointerCancel={finishPointerDrag}
              onPointerLeave={finishPointerDrag}
              onClickCapture={handleTrackClickCapture}
              className={`no-scrollbar flex w-full snap-x snap-mandatory items-stretch gap-3 overflow-x-auto px-[5vw] py-2 select-none sm:gap-4 sm:px-6 lg:gap-5 lg:px-8 focus:outline-none focus-visible:ring-1 focus-visible:ring-metallic-400 ${
                isDragging ? "cursor-grabbing snap-none" : "cursor-grab"
              }`}
            >
              {categories.map((cat, idx) => {
                const name = localize(cat.name, cat.nameEn, locale);
                const worksCount = cat._count?.works ?? 0;
                const isActive = idx === safeActiveIndex;

                return (
                  <div
                    key={cat.id}
                    ref={(el) => {
                      slideRefs.current[idx] = el;
                    }}
                    className="aspect-[3/4] w-[90vw] max-h-[64vh] shrink-0 snap-center sm:w-[60vw] sm:max-h-[66vh] md:w-[44vw] lg:w-[34vw] lg:max-h-[min(68vh,580px)] xl:w-[31vw]"
                  >
                    <Link
                      href={`/portofoliu/${cat.slug}`}
                      data-cursor="view"
                      draggable={false}
                      className={`group relative block h-full w-full overflow-hidden border bg-obsidian-900 transition-all duration-500 ${
                        isActive
                          ? "border-metallic-300/85 opacity-100 shadow-[0_24px_65px_rgba(0,0,0,0.85)]"
                          : "border-metallic-800/80 opacity-85 hover:border-metallic-500/80 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={cat.coverImageUrl}
                        alt={`${dict.portfolio.styleAltPrefix} ${name}`}
                        draggable={false}
                        className="h-full w-full object-cover object-center transition duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/20 via-30% to-transparent" />

                      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 sm:p-4">
                        <span className="border border-metallic-500/70 bg-obsidian-950/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-metallic-100 backdrop-blur-sm">
                          {padTwo(idx + 1)}
                        </span>
                        <span
                          aria-hidden="true"
                          className="flex h-8 w-8 items-center justify-center border border-metallic-500/70 bg-obsidian-950/85 text-metallic-100 backdrop-blur-sm transition group-hover:border-metallic-200 group-hover:text-metallic-50"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-metallic-200">
                          {worksCount}{" "}
                          {worksCount === 1
                            ? dict.portfolio.workSingular
                            : dict.portfolio.workPlural}
                        </p>
                        <h3 className="mt-1 font-display text-lg leading-tight text-metallic-50 sm:text-xl">
                          {name}
                        </h3>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="metallic-surface mt-5 flex flex-col gap-4 border border-metallic-800/90 bg-obsidian-900/95 px-5 py-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="min-w-0">
                <h3 className="truncate font-display text-xl text-metallic-50 sm:text-2xl">
                  {activeName}
                </h3>
                <p className="mt-1 line-clamp-1 text-xs text-metallic-300">
                  {activeWorksCount}{" "}
                  {activeWorksCount === 1
                    ? dict.portfolio.workSingular
                    : dict.portfolio.workPlural}{" "}
                  • {activeDescription}
                </p>
              </div>

              <Link
                href={`/portofoliu/${activeCategory.slug}`}
                className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-metallic-50 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
              >
                {dict.portfolio.openGallery}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat, idx) => {
                  const name = localize(cat.name, cat.nameEn, locale);
                  const isActive = idx === safeActiveIndex;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-style-slug={cat.slug}
                      aria-pressed={isActive}
                      onClick={() => scrollToIndex(idx)}
                      className={
                        isActive
                          ? "border border-metallic-50 bg-metallic-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-obsidian-950 transition"
                          : "border border-metallic-800 bg-obsidian-900 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-metallic-200 transition hover:border-metallic-500 hover:text-metallic-50"
                      }
                    >
                      {name}
                    </button>
                  );
                })}
              </div>

              <Link
                href="/portofoliu"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.22em] text-metallic-300 transition hover:text-metallic-50"
              >
                {dict.portfolio.viewFullPortfolio}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
