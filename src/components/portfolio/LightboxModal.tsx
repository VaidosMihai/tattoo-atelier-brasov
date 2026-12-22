"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { type TouchEvent, useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export interface LightboxItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  bodyZone?: string;
  sessionDuration?: string;
  styleName?: string;
  styleSlug?: string;
  isDemoPlaceholder?: boolean;
}

interface LightboxModalProps {
  items: LightboxItem[];
  activeIndex: number | null;
  locale: Locale;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  locale,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const dict = getDictionary(locale);
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      closeButtonRef.current?.focus();
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowRight") {
        onChangeIndex((activeIndex + 1) % items.length);
        return;
      }
      if (e.key === "ArrowLeft") {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex]);

  if (!isOpen || activeIndex === null) return null;
  const item = items[activeIndex];
  if (!item) return null;

  const bookingHref = item.styleSlug
    ? `/programare?stil=${encodeURIComponent(item.styleSlug)}&ref=${encodeURIComponent(item.title)}`
    : "/programare";

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    if (items.length <= 1 || e.touches.length !== 1) return;
    touchStartXRef.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
    if (
      items.length <= 1 ||
      activeIndex === null ||
      touchStartXRef.current === null ||
      e.changedTouches.length === 0
    ) {
      touchStartXRef.current = null;
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (dx <= -45) {
      onChangeIndex((activeIndex + 1) % items.length);
    } else if (dx >= 45) {
      onChangeIndex((activeIndex - 1 + items.length) % items.length);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-y-auto border border-metallic-800 bg-obsidian-900 lg:flex-row lg:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={dict.lightbox.close}
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center border border-metallic-700 bg-obsidian-950/90 text-metallic-100 transition hover:border-metallic-300"
        >
          <X className="h-5 w-5" />
        </button>

        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative flex flex-1 touch-pan-y items-center justify-center bg-obsidian-950 p-3 sm:p-6"
        >
          <img
            src={item.imageUrl}
            alt={item.title}
            className="max-h-[60vh] w-auto max-w-full object-contain lg:max-h-[82vh]"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + items.length) % items.length)
                }
                aria-label={dict.lightbox.prev}
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-metallic-700 bg-obsidian-950/85 text-metallic-100 transition hover:border-metallic-300"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                aria-label={dict.lightbox.next}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-metallic-700 bg-obsidian-950/85 text-metallic-100 transition hover:border-metallic-300"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        <div className="flex w-full flex-col justify-between border-t border-metallic-800 p-6 lg:w-80 lg:border-l lg:border-t-0">
          <div>
            {item.styleName && (
              <p className="text-[11px] uppercase tracking-[0.24em] text-metallic-400">
                {item.styleName}
              </p>
            )}
            <h3 className="mt-2 font-display text-xl text-metallic-50">
              {item.title}
            </h3>
            {item.isDemoPlaceholder && (
              <span className="mt-2 inline-block border border-metallic-700 px-2 py-0.5 text-[10px] uppercase tracking-widest text-metallic-400">
                {dict.lightbox.demoBadge}
              </span>
            )}
            {item.description && (
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {item.description}
              </p>
            )}
            <dl className="mt-5 space-y-2 border-t border-metallic-800 pt-4 text-xs">
              {item.bodyZone && (
                <div className="flex justify-between gap-2">
                  <dt className="uppercase tracking-wider text-metallic-400">
                    {dict.lightbox.bodyZoneLabel}
                  </dt>
                  <dd className="text-metallic-200">{item.bodyZone}</dd>
                </div>
              )}
              {item.sessionDuration && (
                <div className="flex justify-between gap-2">
                  <dt className="uppercase tracking-wider text-metallic-400">
                    {dict.lightbox.durationLabel}
                  </dt>
                  <dd className="text-metallic-200">{item.sessionDuration}</dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt className="uppercase tracking-wider text-metallic-400">
                  {dict.lightbox.positionLabel}
                </dt>
                <dd className="text-metallic-300">
                  {activeIndex + 1} / {items.length}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 pt-4">
            <Link
              href={bookingHref}
              className="block w-full border border-metallic-300 bg-metallic-50 px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
            >
              {dict.lightbox.requestSimilarCta}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
