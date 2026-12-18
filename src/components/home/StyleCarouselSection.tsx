"use client";

import type { StyleCategory } from "@prisma/client";
import { ArrowRight, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Link from "next/link";
import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  computeRingMetrics,
  getCardVisualRole,
  normalizeIndex,
  shortestCircularDelta,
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

  const [virtualIndex, setVirtualIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(1024);
  const [dragOffsetDeg, setDragOffsetDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const suppressClickRef = useRef(false);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    dx: number;
    isHorizontal: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    dx: 0,
    isHorizontal: false,
  });

  const activeIndex = normalizeIndex(virtualIndex, count);
  const metrics = computeRingMetrics(count, stageWidth);
  const activeCategory = count > 0 ? categories[activeIndex] : null;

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
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.round(el.getBoundingClientRect().width);
      if (nextWidth > 0) {
        setStageWidth(nextWidth);
      }
    };

    updateWidth();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const step = useCallback(
    (direction: -1 | 1) => {
      if (count <= 1) return;
      setVirtualIndex((prev) => prev + direction);
    },
    [count]
  );

  const rotateTo = useCallback(
    (targetIndex: number) => {
      if (count <= 1) return;
      setVirtualIndex((prev) => {
        const current = normalizeIndex(prev, count);
        const delta = shortestCircularDelta(current, targetIndex, count);
        return prev + delta;
      });
    },
    [count]
  );

  useEffect(() => {
    if (count <= 1 || isPaused || isDragging || prefersReducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      setVirtualIndex((prev) => prev + 1);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [count, isPaused, isDragging, prefersReducedMotion]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (count <= 1 || event.button > 0) return;
    dragStateRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      isHorizontal: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    state.dx = dx;

    if (!state.isHorizontal) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        state.isHorizontal = true;
        setIsDragging(true);
      } else if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
        state.active = false;
        return;
      } else {
        return;
      }
    }

    const dragStepRatio = Math.max(metrics.cardWidth, 180);
    const nextAngle = (dx / dragStepRatio) * metrics.stepAngle;
    setDragOffsetDeg(nextAngle);
  }

  function finishPointerDrag(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    const wasHorizontal = state.isHorizontal;
    const finalDx = state.dx;

    dragStateRef.current = {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      dx: 0,
      isHorizontal: false,
    };
    setDragOffsetDeg(0);
    setIsDragging(false);

    if (wasHorizontal) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 120);

      if (finalDx <= -40) {
        step(1);
      } else if (finalDx >= 40) {
        step(-1);
      }
    }
  }

  function handleStageClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  const ringRotationDeg =
    count >= 4 ? -(virtualIndex * metrics.stepAngle) + dragOffsetDeg : dragOffsetDeg;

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
                {dict.portfolio.framePrefix} {padTwo(activeIndex + 1)} / {padTwo(count)}
              </div>
              <p className="hidden text-[11px] uppercase tracking-[0.18em] text-metallic-400 sm:block">
                {dict.portfolio.dragHint}
              </p>
            </div>
          )}
        </div>

        {count > 0 && activeCategory && (
          <>
            <div
              ref={stageRef}
              role="region"
              aria-label={dict.portfolio.carouselLabel}
              tabIndex={0}
              onKeyDown={handleKeyDown}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocusCapture={() => setIsPaused(true)}
              onBlurCapture={() => setIsPaused(false)}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishPointerDrag}
              onPointerCancel={finishPointerDrag}
              onClickCapture={handleStageClickCapture}
              style={{
                height: `${metrics.stageHeight}px`,
                perspective: `${metrics.perspective}px`,
              }}
              className="relative mt-8 w-full touch-pan-y select-none overflow-hidden focus:outline-none focus-visible:ring-1 focus-visible:ring-metallic-400"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-72 w-[78%] max-w-2xl -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,212,216,0.12)_0%,rgba(9,9,11,0)_72%)] blur-2xl"
              />

              <div
                style={{
                  transformStyle: "preserve-3d",
                  transform: `translateZ(-${metrics.radius}px) rotateY(${ringRotationDeg}deg)`,
                  transition:
                    isDragging || prefersReducedMotion
                      ? "none"
                      : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="absolute left-1/2 top-1/2 h-0 w-0"
              >
                {categories.map((cat, idx) => {
                  const name = localize(cat.name, cat.nameEn, locale);
                  const shortDescription = localize(
                    cat.shortDescription,
                    cat.shortDescriptionEn,
                    locale
                  );
                  const worksCount = cat._count?.works ?? 0;
                  const delta = shortestCircularDelta(activeIndex, idx, count);
                  const role = getCardVisualRole(delta);
                  const cardAngle =
                    count >= 4 ? idx * metrics.stepAngle : delta * metrics.stepAngle;
                  const cardScale =
                    role === "front" ? 1 : role === "near" ? 0.92 : 0.84;

                  const baseTransform = `translate(-50%, -50%) rotateY(${cardAngle}deg) translateZ(${metrics.radius}px) scale(${cardScale})`;

                  const sharedStyle = {
                    width: `${metrics.cardWidth}px`,
                    height: `${metrics.cardHeight}px`,
                    transform: baseTransform,
                    zIndex: role === "front" ? 30 : role === "near" ? 20 : 10,
                    transition:
                      isDragging || prefersReducedMotion
                        ? "none"
                        : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                  };

                  if (role === "rear") {
                    return (
                      <div
                        key={cat.id}
                        aria-hidden="true"
                        style={sharedStyle}
                        className="pointer-events-none absolute left-0 top-0 overflow-hidden border border-metallic-800/60 bg-obsidian-950/75"
                      >
                        <img
                          src={cat.coverImageUrl}
                          alt=""
                          draggable={false}
                          className="h-full w-full object-cover opacity-35 brightness-75 blur-[1px]"
                        />
                        <div className="absolute inset-0 bg-obsidian-950/55" />
                      </div>
                    );
                  }

                  if (role === "near") {
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => rotateTo(idx)}
                        aria-label={`${dict.portfolio.selectStylePrefix} ${name}`}
                        style={sharedStyle}
                        className="group absolute left-0 top-0 cursor-pointer overflow-hidden border border-metallic-700/80 bg-obsidian-950 text-left transition-colors hover:border-metallic-400"
                      >
                        <img
                          src={cat.coverImageUrl}
                          alt=""
                          draggable={false}
                          className="h-full w-full object-cover opacity-55 brightness-75 transition duration-500 group-hover:scale-105 group-hover:opacity-75"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/65 to-obsidian-950/40" />
                        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                          <span className="border border-metallic-600/80 bg-obsidian-950/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-metallic-100">
                            {padTwo(idx + 1)}
                          </span>
                        </div>
                        <div className="absolute inset-x-0 bottom-0 p-5">
                          <h3 className="font-display text-xl text-metallic-100">
                            {name}
                          </h3>
                        </div>
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={cat.id}
                      href={`/portofoliu/${cat.slug}`}
                      style={sharedStyle}
                      className="group absolute left-0 top-0 overflow-hidden border border-metallic-300/80 bg-obsidian-900 shadow-[0_0_0_1px_rgba(226,232,240,0.2),0_28px_70px_rgba(0,0,0,0.85)]"
                    >
                      <img
                        src={cat.coverImageUrl}
                        alt={`${dict.portfolio.styleAltPrefix} ${name}`}
                        draggable={false}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/60 to-obsidian-950/20" />

                      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
                        <span className="border border-metallic-500/70 bg-obsidian-950/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-metallic-100">
                          {padTwo(idx + 1)}
                        </span>
                        <span
                          aria-hidden="true"
                          className="flex h-8 w-8 items-center justify-center border border-metallic-500/70 bg-obsidian-950/90 text-metallic-100 transition group-hover:border-metallic-200 group-hover:text-metallic-50"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                        <p className="text-[11px] uppercase tracking-[0.24em] text-metallic-200">
                          {worksCount}{" "}
                          {worksCount === 1
                            ? dict.portfolio.workSingular
                            : dict.portfolio.workPlural}
                        </p>
                        <h3 className="mt-1.5 font-display text-2xl text-metallic-50 sm:text-[26px]">
                          {name}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-metallic-200">
                          {shortDescription}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="metallic-surface mt-2 flex flex-col gap-4 border border-metallic-800/90 bg-obsidian-900/95 px-5 py-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-6">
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

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={dict.portfolio.scrollLeft}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-metallic-700 bg-obsidian-950 text-metallic-100 transition hover:border-metallic-300 hover:text-metallic-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={dict.portfolio.scrollRight}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-metallic-700 bg-obsidian-950 text-metallic-100 transition hover:border-metallic-300 hover:text-metallic-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <Link
                  href={`/portofoliu/${activeCategory.slug}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap bg-metallic-50 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
                >
                  {dict.portfolio.openGallery}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat, idx) => {
                  const name = localize(cat.name, cat.nameEn, locale);
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-style-slug={cat.slug}
                      aria-pressed={isActive}
                      onClick={() => rotateTo(idx)}
                      className={
                        isActive
                          ? "border border-metallic-200 bg-metallic-100 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-obsidian-950 transition"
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
          </>
        )}
      </div>
    </section>
  );
}
