"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  ALL_OFF_MOTION_FLAGS,
  DEFAULT_MOTION_FLAGS,
  mergeMotionFlags,
  MOTION_STORAGE_KEY,
  type MotionFlagKey,
  type MotionFlags,
  resolveMotionQueryOverride,
} from "@/lib/motion-pack";

interface MotionPackContextValue {
  flags: MotionFlags;
  prefersReducedMotion: boolean;
  replayNonce: number;
  setFlag: (key: MotionFlagKey, value: boolean) => void;
  setAll: (enabled: boolean) => void;
  triggerPreloaderReplay: () => void;
}

const MotionPackContext = createContext<MotionPackContextValue | null>(null);

export function MotionPackProvider({ children }: { children: ReactNode }) {
  const [flags, setFlags] = useState<MotionFlags>(DEFAULT_MOTION_FLAGS);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mq.addEventListener("change", onMqChange);

    const queryOverride = resolveMotionQueryOverride(window.location.search);
    if (queryOverride === "off") {
      setFlags({ ...ALL_OFF_MOTION_FLAGS });
    } else if (queryOverride === "on") {
      setFlags({ ...DEFAULT_MOTION_FLAGS });
    } else {
      try {
        const stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
        if (stored) {
          setFlags(mergeMotionFlags(JSON.parse(stored)));
        }
      } catch {
        // Ignore storage read errors in restricted contexts
      }
    }

    return () => {
      mq.removeEventListener("change", onMqChange);
    };
  }, []);

  useEffect(() => {
    const anyMotionActive =
      flags.heroInk ||
      flags.marquee ||
      flags.scrollDivider ||
      flags.spotlight ||
      flags.parallax ||
      flags.preloader ||
      flags.cursor;
    document.documentElement.classList.toggle("fx-motion-active", anyMotionActive);
    document.documentElement.classList.toggle(
      "fx-spotlight-enabled",
      flags.spotlight
    );
    return () => {
      document.documentElement.classList.remove("fx-motion-active");
      document.documentElement.classList.remove("fx-spotlight-enabled");
    };
  }, [flags]);

  const persistFlags = useCallback((next: MotionFlags) => {
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const setFlag = useCallback(
    (key: MotionFlagKey, value: boolean) => {
      setFlags((prev) => {
        const next = { ...prev, [key]: value };
        persistFlags(next);
        return next;
      });
    },
    [persistFlags]
  );

  const setAll = useCallback(
    (enabled: boolean) => {
      const next = enabled
        ? { ...DEFAULT_MOTION_FLAGS }
        : { ...ALL_OFF_MOTION_FLAGS };
      setFlags(next);
      persistFlags(next);
    },
    [persistFlags]
  );

  const triggerPreloaderReplay = useCallback(() => {
    setFlags((prev) => {
      if (prev.preloader) return prev;
      const next = { ...prev, preloader: true };
      persistFlags(next);
      return next;
    });
    setReplayNonce((prev) => prev + 1);
  }, [persistFlags]);

  return (
    <MotionPackContext.Provider
      value={{
        flags,
        prefersReducedMotion,
        replayNonce,
        setFlag,
        setAll,
        triggerPreloaderReplay,
      }}
    >
      {children}
    </MotionPackContext.Provider>
  );
}

export function useMotionPack(): MotionPackContextValue {
  const ctx = useContext(MotionPackContext);
  if (!ctx) {
    return {
      flags: DEFAULT_MOTION_FLAGS,
      prefersReducedMotion: false,
      replayNonce: 0,
      setFlag: () => undefined,
      setAll: () => undefined,
      triggerPreloaderReplay: () => undefined,
    };
  }
  return ctx;
}
