"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionPack } from "./MotionPackProvider";

export function ScrollInkDivider() {
  const { flags } = useMotionPack();
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);

  const visible = flags.scrollDivider;

  useEffect(() => {
    if (!visible) return;
    setDrawn(false);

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
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="overflow-hidden bg-obsidian-950 py-3"
    >
      <svg
        viewBox="0 0 1200 56"
        fill="none"
        className="mx-auto h-12 w-full max-w-6xl px-4"
      >
        <path
          d="M 20 28 L 540 28"
          stroke="rgba(228, 228, 231, 0.55)"
          strokeWidth="1.2"
          strokeDasharray="540"
          strokeDashoffset={drawn ? 0 : 540}
          style={{
            transition: "stroke-dashoffset 1.05s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        <path
          d="M 1180 28 L 660 28"
          stroke="rgba(228, 228, 231, 0.55)"
          strokeWidth="1.2"
          strokeDasharray="540"
          strokeDashoffset={drawn ? 0 : 540}
          style={{
            transition: "stroke-dashoffset 1.05s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        <path
          d="M 552 28 L 570 18 M 552 28 L 570 38 M 648 28 L 630 18 M 648 28 L 630 38"
          stroke="rgba(228, 228, 231, 0.45)"
          strokeWidth="1.1"
          strokeDasharray="90"
          strokeDashoffset={drawn ? 0 : 90}
          style={{
            transition:
              "stroke-dashoffset 0.8s 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        <path
          d="M 576 28 L 600 8 L 624 28 L 600 48 Z"
          stroke="#f0a065"
          strokeWidth="1.6"
          strokeDasharray="130"
          strokeDashoffset={drawn ? 0 : 130}
          style={{
            filter: "drop-shadow(0 0 6px rgba(240, 160, 101, 0.45))",
            transition:
              "stroke-dashoffset 0.9s 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        <path
          d="M 590 28 L 600 19 L 610 28 L 600 37 Z"
          stroke="rgba(244, 244, 245, 0.7)"
          strokeWidth="1"
          strokeDasharray="60"
          strokeDashoffset={drawn ? 0 : 60}
          style={{
            transition:
              "stroke-dashoffset 0.6s 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        <circle
          cx="600"
          cy="28"
          r="3"
          fill="#f0a065"
          style={{
            opacity: drawn ? 1 : 0,
            transition: "opacity 0.45s 0.55s ease",
          }}
        />
      </svg>
    </div>
  );
}
