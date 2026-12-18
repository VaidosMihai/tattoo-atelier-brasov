"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { useMotionPack } from "./MotionPackProvider";

export function InkCursor({ locale }: { locale: Locale }) {
  const { flags, prefersReducedMotion } = useMotionPack();
  const dotRef = useRef<HTMLDivElement>(null);
  const [cursorMode, setCursorMode] = useState<"default" | "view" | "drag">(
    "default"
  );
  const [visible, setVisible] = useState(false);

  const active = flags.cursor && !prefersReducedMotion;

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let rafId = 0;
    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let started = false;

    const tick = () => {
      current.x += (target.x - current.x) * 0.22;
      current.y += (target.y - current.y) * 0.22;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (event: MouseEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!started) {
        current.x = event.clientX;
        current.y = event.clientY;
        started = true;
        setVisible(true);
      }

      const el =
        event.target instanceof HTMLElement
          ? (event.target.closest("[data-cursor]") as HTMLElement | null)
          : null;
      const mode = el?.dataset.cursor;
      if (mode === "view" || mode === "drag") {
        setCursorMode(mode);
      } else {
        setCursorMode("default");
      }
    };

    const onLeave = () => {
      setVisible(false);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [active]);

  if (!active || !visible) return null;

  const badgeLabel =
    cursorMode === "view"
      ? locale === "en"
        ? "VIEW"
        : "VEZI"
      : cursorMode === "drag"
        ? locale === "en"
          ? "DRAG"
          : "GLISEAZĂ"
        : "";

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[60] hidden items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 md:flex ${
        cursorMode === "default"
          ? "h-5 w-5 border-[#f0a065]/70 bg-[#f0a065]/10"
          : "h-14 w-14 border-[#f0a065] bg-obsidian-950/90"
      }`}
    >
      {badgeLabel && (
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#f0a065]">
          {badgeLabel}
        </span>
      )}
    </div>
  );
}
