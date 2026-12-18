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

interface SmokeCloud {
  phase: number;
  speed: number;
  baseYRatio: number;
  radius: number;
  warm: boolean;
}

export function HeroInkCanvas() {
  const { flags } = useMotionPack();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const active = flags.heroInk;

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
    const clouds: SmokeCloud[] = [
      { phase: 0.2, speed: 0.32, baseYRatio: 0.26, radius: 220, warm: true },
      { phase: 2.1, speed: 0.24, baseYRatio: 0.56, radius: 260, warm: false },
      { phase: 4.0, speed: 0.28, baseYRatio: 0.42, radius: 190, warm: true },
      { phase: 5.3, speed: 0.22, baseYRatio: 0.72, radius: 240, warm: false },
    ];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? 20 : 42;
      embers.length = 0;
      for (let i = 0; i < targetCount; i += 1) {
        embers.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -0.3 - Math.random() * 0.55,
          radius: 1.4 + Math.random() * 1.8,
          alpha: 0.45 + Math.random() * 0.45,
          warm: i % 2 === 0,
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
      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      // Four drifting volumetric smoky ink & warm copper clouds
      for (const cloud of clouds) {
        const cx =
          width * (0.5 + 0.36 * Math.sin(time * cloud.speed + cloud.phase));
        const cy =
          height * cloud.baseYRatio +
          Math.cos(time * cloud.speed * 0.8 + cloud.phase) * 38;
        const grad = ctx.createRadialGradient(
          cx,
          cy,
          10,
          cx,
          cy,
          cloud.radius
        );
        if (cloud.warm) {
          grad.addColorStop(0, "rgba(217, 123, 62, 0.14)");
          grad.addColorStop(0.55, "rgba(217, 123, 62, 0.05)");
          grad.addColorStop(1, "rgba(217, 123, 62, 0)");
        } else {
          grad.addColorStop(0, "rgba(212, 212, 216, 0.09)");
          grad.addColorStop(0.55, "rgba(212, 212, 216, 0.03)");
          grad.addColorStop(1, "rgba(212, 212, 216, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, cloud.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Five flowing ink ribbons bending subtly near the cursor
      for (let r = 0; r < 5; r += 1) {
        ctx.beginPath();
        const baseY = height * (0.2 + r * 0.15);
        const amp = 28 + r * 11;
        const freq = 0.0028 + r * 0.0007;
        for (let x = 0; x <= width; x += 22) {
          let py =
            baseY +
            Math.sin(x * freq + time * (1.05 + r * 0.16) + r * 1.3) * amp +
            Math.cos(x * freq * 0.55 - time * 0.8) * (amp * 0.45);
          const dx = x - pointer.x;
          const dy = py - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170) {
            py += ((dy >= 0 ? 1 : -1) * (1 - dist / 170)) * 28;
          }
          if (x === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.strokeStyle =
          r % 2 === 0
            ? "rgba(240, 160, 101, 0.28)"
            : "rgba(228, 228, 231, 0.2)";
        ctx.lineWidth = r % 2 === 0 ? 2.1 : 1.4;
        ctx.stroke();
      }

      // Luminous drifting metallic & warm copper dust particles
      for (const p of embers) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < 160) {
          const push = (1 - dist / 160) * 1.1;
          p.x += (dx / dist) * push;
          p.y += (dy / dist) * push;
        }

        p.x += p.vx + Math.sin(time + p.y * 0.015) * 0.22;
        p.y += p.vy;

        if (p.y < -16) {
          p.y = height + 16;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(240, 160, 101, ${p.alpha})`
          : `rgba(244, 244, 245, ${p.alpha * 0.85})`;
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
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
}
