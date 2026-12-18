"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionPack } from "./MotionPackProvider";

export function ScrollInkDivider() {
  const { flags, prefersReducedMotion } = useMotionPack();
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);

  const visible = flags.scrollDivider;

  useEffect(() => {
    if (!visible) return;
    if (prefersReducedMotion) {
      setDrawn(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setDrawn(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setDrawn(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: "40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, prefersReducedMotion]);

  if (!visible) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="overflow-hidden bg-obsidian-950 py-3"
    >
      <svg
        viewBox="0 0 1200 40"
        fill="none"
        className="mx-auto h-8 w-full max-w-6xl px-4"
      >
        <path
          d="M 20 20 L 555 20"
          stroke="rgba(161, 161, 170, 0.35)"
          strokeWidth="1"
          strokeDasharray="560"
          strokeDashoffset={drawn ? 0 : 560}
          style={{
            transition: prefersReducedMotion
              ? "none"
              : "stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        <path
          d="M 1180 20 L 645 20"
          stroke="rgba(161, 161, 170, 0.35)"
          strokeWidth="1"
          strokeDasharray="560"
          strokeDashoffset={drawn ? 0 : 560}
          style={{
            transition: prefersReducedMotion
              ? "none"
              : "stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        <path
          d="M 580 20 L 600 6 L 620 20 L 600 34 Z"
          stroke="#f0a065"
          strokeWidth="1.25"
          strokeDasharray="90"
          strokeDashoffset={drawn ? 0 : 90}
          style={{
            transition: prefersReducedMotion
              ? "none"
              : "stroke-dashoffset 0.9s 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        <circle
          cx="600"
          cy="20"
          r="2.4"
          fill="#f0a065"
          style={{
            opacity: drawn ? 1 : 0,
            transition: prefersReducedMotion ? "none" : "opacity 0.5s 0.55s ease",
          }}
        />
      </svg>
    </div>
  );
}
