"use client";

import { useEffect } from "react";
import { useMotionPack } from "./MotionPackProvider";

export function SpotlightTracker() {
  const { flags, prefersReducedMotion } = useMotionPack();
  const active = flags.spotlight && !prefersReducedMotion;

  useEffect(() => {
    if (!active) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let rafPending = false;
    let lastX = 0;
    let lastY = 0;
    let lastTarget: HTMLElement | null = null;

    const flush = () => {
      rafPending = false;
      if (!lastTarget) return;
      const rect = lastTarget.getBoundingClientRect();
      lastTarget.style.setProperty("--spot-x", `${lastX - rect.left}px`);
      lastTarget.style.setProperty("--spot-y", `${lastY - rect.top}px`);
    };

    const onPointerMove = (event: PointerEvent) => {
      const target =
        event.target instanceof HTMLElement
          ? (event.target.closest(".metallic-surface") as HTMLElement | null)
          : null;
      if (!target) return;
      lastTarget = target;
      lastX = event.clientX;
      lastY = event.clientY;
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(flush);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [active]);

  return null;
}
