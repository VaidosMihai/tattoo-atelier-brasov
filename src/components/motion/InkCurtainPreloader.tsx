"use client";

import { useEffect, useState } from "react";
import { useMotionPack } from "./MotionPackProvider";

const SESSION_KEY = "bobiink_intro_seen";

export function InkCurtainPreloader({ studioName }: { studioName: string }) {
  const { flags, replayNonce } = useMotionPack();
  const [phase, setPhase] = useState<"idle" | "shown" | "lifting">("idle");

  useEffect(() => {
    if (!flags.preloader) {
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
    }, 900);
    const hideTimer = window.setTimeout(() => {
      setPhase("idle");
    }, 1550);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(hideTimer);
    };
  }, [flags.preloader, replayNonce]);

  if (phase === "idle") return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[70] flex flex-col items-center justify-center bg-obsidian-950 text-metallic-50 transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "lifting" ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <p className="font-display text-3xl tracking-[0.42em] text-metallic-50 sm:text-5xl">
        {studioName.toUpperCase()}
      </p>
      <div className="mt-5 h-[2px] w-44 overflow-hidden bg-metallic-800">
        <div
          key={replayNonce}
          className="fx-intro-bar h-full w-full bg-gradient-to-r from-[#c86b32] via-[#f0a065] to-[#ffd0a8]"
        />
      </div>
      <p className="mt-4 text-[11px] uppercase tracking-[0.35em] text-metallic-300">
        BRAȘOV • TATTOO ATELIER
      </p>
    </div>
  );
}
