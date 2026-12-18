"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useMotionPack } from "./MotionPackProvider";

export function ParallaxMedia({
  children,
  strength = 20,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const { flags, prefersReducedMotion } = useMotionPack();
  const containerRef = useRef<HTMLDivElement>(null);
  const [offsetY, setOffsetY] = useState(0);

  const active = flags.parallax && !prefersReducedMotion;

  useEffect(() => {
    if (!active) {
      setOffsetY(0);
      return;
    }

    let rafPending = false;
    const update = () => {
      rafPending = false;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportMid = window.innerHeight / 2;
      const elMid = rect.top + rect.height / 2;
      const norm = (elMid - viewportMid) / Math.max(window.innerHeight, 1);
      const clamped = Math.max(-1, Math.min(1, norm));
      setOffsetY(Math.round(clamped * strength * 10) / 10);
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [active, strength]);

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <div
        style={
          active
            ? {
                transform: `translate3d(0, ${offsetY}px, 0) scale(1.07)`,
                willChange: "transform",
              }
            : undefined
        }
        className="h-full w-full"
      >
        {children}
      </div>
    </div>
  );
}
