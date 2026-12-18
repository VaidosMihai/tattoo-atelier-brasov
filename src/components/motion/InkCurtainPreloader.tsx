"use client";

import { useEffect, useState } from "react";
import { useMotionPack } from "./MotionPackProvider";

const SESSION_KEY = "bobiink_intro_seen";

export function InkCurtainPreloader({ studioName }: { studioName: string }) {
  const { flags, prefersReducedMotion, replayNonce } = useMotionPack();
  const [phase, setPhase] = useState<"idle" | "shown" | "lifting">("idle");

  useEffect(() => {
    if (!flags.preloader || prefersReducedMotion) {
      setPhase("idle");
      return;
    }

    const isReplay = replayNonce > 0;
    if (!isReplay) {
      try {
        if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
          return;
        }
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Proceed with curtain if storage unavailable
      }
    }

    setPhase("shown");
    const liftTimer = window.setTimeout(() => {
      setPhase("lifting");
    }, 480);
    const hideTimer = window.setTimeout(() => {
      setPhase("idle");
    }, 1050);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(hideTimer);
    };
  }, [flags.preloader, prefersReducedMotion, replayNonce]);

  if (phase === "idle") return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[70] flex flex-col items-center justify-center bg-obsidian-950 text-metallic-50 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "lifting" ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <p className="font-display text-2xl tracking-[0.4em] text-metallic-50 sm:text-4xl">
        {studioName.toUpperCase()}
      </p>
      <div className="mt-4 h-px w-28 bg-gradient-to-r from-transparent via-[#f0a065] to-transparent" />
      <p className="mt-3 text-[10px] uppercase tracking-[0.35em] text-metallic-300">
        BRAȘOV • TATTOO ATELIER
      </p>
    </div>
  );
}
