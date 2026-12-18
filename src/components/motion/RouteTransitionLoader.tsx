"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import {
  ROUTE_LOADER_GIF_SRC,
  ROUTE_LOADER_START_EVENT,
  shouldTriggerRouteLoader,
} from "@/lib/route-loader";
import { LoadingScreenView } from "./LoadingScreenView";

type LoaderPhase = "idle" | "visible" | "fading";

const MIN_VISIBLE_MS = 220;
const FADE_OUT_MS = 200;
const FAILSAFE_TIMEOUT_MS = 8000;

export function RouteTransitionLoader({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchString = searchParams.toString();
  const routeKey = `${pathname}?${searchString}`;

  const [phase, setPhase] = useState<LoaderPhase>("idle");
  const phaseRef = useRef<LoaderPhase>("idle");
  const shownAtRef = useRef(0);
  const prevRouteKeyRef = useRef<string | null>(null);
  const showTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);

  const setPhaseSynced = useCallback((next: LoaderPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const clearTimers = useCallback(() => {
    if (showTimerRef.current !== null) {
      window.clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const fadeOutAndHide = useCallback(
    (delayMs = 0) => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      if (failsafeTimerRef.current !== null) {
        window.clearTimeout(failsafeTimerRef.current);
        failsafeTimerRef.current = null;
      }

      const startFade = () => {
        fadeTimerRef.current = null;
        setPhaseSynced("fading");
        hideTimerRef.current = window.setTimeout(() => {
          hideTimerRef.current = null;
          setPhaseSynced("idle");
        }, FADE_OUT_MS);
      };

      if (delayMs <= 0) {
        startFade();
      } else {
        fadeTimerRef.current = window.setTimeout(startFade, delayMs);
      }
    },
    [setPhaseSynced]
  );

  const showLoader = useCallback(() => {
    clearTimers();
    shownAtRef.current = Date.now();
    setPhaseSynced("visible");
    failsafeTimerRef.current = window.setTimeout(() => {
      failsafeTimerRef.current = null;
      fadeOutAndHide(0);
    }, FAILSAFE_TIMEOUT_MS);
  }, [clearTimers, fadeOutAndHide, setPhaseSynced]);

  const scheduleShowLoader = useCallback(() => {
    clearTimers();
    showTimerRef.current = window.setTimeout(() => {
      showTimerRef.current = null;
      showLoader();
    }, 0);
  }, [clearTimers, showLoader]);

  const hideImmediately = useCallback(() => {
    clearTimers();
    setPhaseSynced("idle");
  }, [clearTimers, setPhaseSynced]);

  // Preload the animated GIF once so it displays instantaneously on click
  useEffect(() => {
    const img = new window.Image();
    img.src = ROUTE_LOADER_GIF_SRC;
  }, []);

  // Window bubble-phase listener so React capture/bubble handlers run first and
  // stopPropagation() (e.g. 3D carousel drag suppression) cancels the loader.
  // Next.js <Link> always calls preventDefault() internally, so we check explicit opt-outs.
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const skipLoader =
        anchor.hasAttribute("data-no-route-loader") ||
        anchor.closest("[data-no-route-loader='true']") !== null ||
        (anchor.hasAttribute("data-pricing-tier-id") &&
          document.getElementById("programare") !== null);

      const rawHref = anchor.getAttribute("href") ?? "";
      if (
        shouldTriggerRouteLoader(window.location.href, rawHref, {
          skipLoader,
          button: event.button,
          metaKey: event.metaKey,
          ctrlKey: event.ctrlKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
          targetAttr: anchor.getAttribute("target"),
          hasDownload: anchor.hasAttribute("download"),
        })
      ) {
        scheduleShowLoader();
      }
    };

    window.addEventListener("click", handleClick);
    window.addEventListener(ROUTE_LOADER_START_EVENT, showLoader);
    window.addEventListener("pageshow", hideImmediately);

    return () => {
      window.removeEventListener("click", handleClick);
      window.removeEventListener(ROUTE_LOADER_START_EVENT, showLoader);
      window.removeEventListener("pageshow", hideImmediately);
      clearTimers();
    };
  }, [clearTimers, hideImmediately, scheduleShowLoader, showLoader]);

  // Dismiss loader smoothly once Next.js finishes committing the new route
  useEffect(() => {
    if (prevRouteKeyRef.current === null) {
      prevRouteKeyRef.current = routeKey;
      return;
    }
    if (prevRouteKeyRef.current === routeKey) {
      return;
    }
    prevRouteKeyRef.current = routeKey;

    if (showTimerRef.current !== null) {
      window.clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
      return;
    }

    if (phaseRef.current === "visible") {
      const elapsed = Date.now() - shownAtRef.current;
      const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);
      fadeOutAndHide(remaining);
    }
  }, [fadeOutAndHide, routeKey]);

  if (phase === "idle") return null;

  return (
    <LoadingScreenView
      label={locale === "en" ? "LOADING..." : "SE ÎNCARCĂ..."}
      fading={phase === "fading"}
    />
  );
}
