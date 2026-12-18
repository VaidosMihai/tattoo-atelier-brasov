"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { useMotionPack } from "./MotionPackProvider";

export function InkCursor({ locale }: { locale: Locale }) {
  const { flags } = useMotionPack();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [cursorMode, setCursorMode] = useState<
    "default" | "interactive" | "view" | "drag"
  >("default");
  const [visible, setVisible] = useState(false);

  const active = flags.cursor;

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let rafId = 0;
    const target = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let started = false;

    const tick = () => {
      ringPos.x += (target.x - ringPos.x) * 0.2;
      ringPos.y += (target.y - ringPos.y) * 0.2;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (event: MouseEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!started) {
        ringPos.x = event.clientX;
        ringPos.y = event.clientY;
        started = true;
        setVisible(true);
      }

      const targetEl = event.target instanceof HTMLElement ? event.target : null;
      const customEl = targetEl?.closest("[data-cursor]") as HTMLElement | null;
      const mode = customEl?.dataset.cursor;
      if (mode === "view" || mode === "drag") {
        setCursorMode(mode);
      } else if (targetEl?.closest("a, button, [role='button']")) {
        setCursorMode("interactive");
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
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[65] hidden h-2.5 w-2.5 rounded-full bg-[#f0a065] shadow-[0_0_10px_rgba(240,160,101,0.85)] md:block"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[64] hidden items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 md:flex ${
          cursorMode === "view" || cursorMode === "drag"
            ? "h-16 w-16 border-[#f0a065] bg-obsidian-950/90"
            : cursorMode === "interactive"
              ? "h-11 w-11 border-[#f0a065] bg-[#f0a065]/10"
              : "h-9 w-9 border-[#f0a065]/80 bg-transparent"
        }`}
      >
        {badgeLabel && (
          <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#f0a065]">
            {badgeLabel}
          </span>
        )}
      </div>
    </>
  );
}
