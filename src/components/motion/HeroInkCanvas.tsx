"use client";

import { useEffect, useRef } from "react";
import { useMotionPack } from "./MotionPackProvider";

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  warm: boolean;
}

export function HeroInkCanvas() {
  const { flags, prefersReducedMotion } = useMotionPack();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const active = flags.heroInk && !prefersReducedMotion;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    const pointer = { x: -9999, y: -9999 };
    const embers: Ember[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? 12 : 26;
      embers.length = 0;
      for (let i = 0; i < targetCount; i += 1) {
        embers.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.18 - Math.random() * 0.35,
          radius: 0.9 + Math.random() * 1.9,
          alpha: 0.14 + Math.random() * 0.32,
          warm: i % 3 === 0,
        });
      }
    };

    resize();

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    observer?.observe(canvas);
    window.addEventListener("resize", resize);

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let time = 0;
    const render = () => {
      time += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Four slow obsidian/copper ink smoke ribbons
      for (let r = 0; r < 4; r += 1) {
        ctx.beginPath();
        const baseY = height * (0.28 + r * 0.16);
        const amp = 26 + r * 10;
        const freq = 0.0026 + r * 0.0007;
        for (let x = 0; x <= width; x += 28) {
          const wave =
            Math.sin(x * freq + time * (0.9 + r * 0.18) + r * 1.4) * amp +
            Math.cos(x * freq * 0.5 - time * 0.7) * (amp * 0.4);
          const py = baseY + wave;
          if (x === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.strokeStyle =
          r % 2 === 0
            ? "rgba(217, 123, 62, 0.085)"
            : "rgba(228, 228, 231, 0.06)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // Fine drifting metallic and warm copper dust particles
      for (const p of embers) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < 120) {
          const push = (1 - dist / 120) * 0.45;
          p.x += (dx / dist) * push;
          p.y += (dy / dist) * push;
        }

        p.x += p.vx + Math.sin(time + p.y * 0.01) * 0.12;
        p.y += p.vy;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(240, 160, 101, ${p.alpha})`
          : `rgba(228, 228, 231, ${p.alpha * 0.85})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      observer?.disconnect();
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
