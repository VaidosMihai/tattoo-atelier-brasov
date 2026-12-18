"use client";

import { useEffect, useRef } from "react";
import { useMotionPack } from "./MotionPackProvider";

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface MistCloud {
  phase: number;
  speed: number;
  baseXRatio: number;
  baseYRatio: number;
  radius: number;
  peakAlpha: number;
  warm: boolean;
  parallaxWeight: number;
}

function computeBeamFactor(
  px: number,
  py: number,
  lampX: number,
  lampY: number,
  targetX: number,
  targetY: number,
  topHalfW: number,
  bottomHalfW: number
): number {
  const bx = targetX - lampX;
  const by = targetY - lampY;
  const lenSq = bx * bx + by * by;
  if (lenSq <= 0) return 0;

  const t = ((px - lampX) * bx + (py - lampY) * by) / lenSq;
  if (t < -0.02 || t > 1.02) return 0;

  const clampedT = Math.max(0, Math.min(1, t));
  const closestX = lampX + bx * clampedT;
  const closestY = lampY + by * clampedT;
  const perpDist = Math.hypot(px - closestX, py - closestY);
  const halfWidth = topHalfW + (bottomHalfW - topHalfW) * clampedT;
  if (perpDist >= halfWidth) return 0;

  const radialFalloff = 1 - perpDist / halfWidth;
  const axialFalloff = 1 - clampedT * 0.45;
  return Math.max(0, Math.min(1, radialFalloff * radialFalloff * axialFalloff));
}

function drawBeamCone(
  ctx: CanvasRenderingContext2D,
  lampX: number,
  lampY: number,
  targetX: number,
  targetY: number,
  topHalfW: number,
  bottomHalfW: number,
  stops: Array<[number, string]>
) {
  const dx = targetX - lampX;
  const dy = targetY - lampY;
  const len = Math.hypot(dx, dy);
  if (len <= 0) return;

  // Unit normal perpendicular to beam axis
  const nx = -dy / len;
  const ny = dx / len;

  const grad = ctx.createLinearGradient(lampX, lampY, targetX, targetY);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(lampX + nx * topHalfW, lampY + ny * topHalfW);
  ctx.lineTo(targetX + nx * bottomHalfW, targetY + ny * bottomHalfW);
  ctx.lineTo(targetX - nx * bottomHalfW, targetY - ny * bottomHalfW);
  ctx.lineTo(lampX - nx * topHalfW, lampY - ny * topHalfW);
  ctx.closePath();
  ctx.fill();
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
    let pointerActive = false;

    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    const motes: DustMote[] = [];

    const mistClouds: MistCloud[] = [
      {
        phase: 0.3,
        speed: 0.19,
        baseXRatio: 0.68,
        baseYRatio: 0.34,
        radius: 260,
        peakAlpha: 0.1,
        warm: true,
        parallaxWeight: 0.9,
      },
      {
        phase: 1.8,
        speed: 0.15,
        baseXRatio: 0.56,
        baseYRatio: 0.66,
        radius: 300,
        peakAlpha: 0.08,
        warm: false,
        parallaxWeight: -0.7,
      },
      {
        phase: 3.4,
        speed: 0.17,
        baseXRatio: 0.78,
        baseYRatio: 0.58,
        radius: 240,
        peakAlpha: 0.095,
        warm: true,
        parallaxWeight: 0.65,
      },
      {
        phase: 4.9,
        speed: 0.13,
        baseXRatio: 0.42,
        baseYRatio: 0.74,
        radius: 280,
        peakAlpha: 0.075,
        warm: false,
        parallaxWeight: -0.5,
      },
      {
        phase: 5.7,
        speed: 0.21,
        baseXRatio: 0.84,
        baseYRatio: 0.24,
        radius: 220,
        peakAlpha: 0.09,
        warm: true,
        parallaxWeight: 1.0,
      },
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

      if (!pointerActive) {
        pointer.x = width * 0.72;
        pointer.y = height * 0.45;
        smoothPointer.x = pointer.x;
        smoothPointer.y = pointer.y;
      }

      const targetCount = width < 768 ? 26 : 56;
      motes.length = 0;
      for (let i = 0; i < targetCount; i += 1) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -0.12 - Math.random() * 0.23,
          radius: 0.65 + Math.random() * 1.35,
          baseAlpha: 0.14 + Math.random() * 0.18,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.8 + Math.random() * 1.4,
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
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
      pointer.x = width * 0.72;
      pointer.y = height * 0.45;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    let time = 0;
    const render = () => {
      time += 0.012;
      if (width <= 0 || height <= 0) {
        rafId = window.requestAnimationFrame(render);
        return;
      }

      // Smoothly interpolate pointer for organic motion without jitter
      smoothPointer.x += (pointer.x - smoothPointer.x) * 0.045;
      smoothPointer.y += (pointer.y - smoothPointer.y) * 0.045;

      const normX = Math.max(-1, Math.min(1, (smoothPointer.x / width) * 2 - 1));
      const normY = Math.max(-1, Math.min(1, (smoothPointer.y / height) * 2 - 1));

      ctx.clearRect(0, 0, width, height);

      // Layer A — Organic Volumetric Mist / Smoke Clouds (no lines)
      for (const cloud of mistClouds) {
        const driftX = Math.sin(time * cloud.speed + cloud.phase) * width * 0.08;
        const driftY = Math.cos(time * cloud.speed * 0.72 + cloud.phase) * 26;
        const pxShift = normX * 16 * cloud.parallaxWeight;
        const pyShift = normY * 12 * cloud.parallaxWeight;
        const cx = width * cloud.baseXRatio + driftX + pxShift;
        const cy = height * cloud.baseYRatio + driftY + pyShift;
        const radius =
          cloud.radius * (0.94 + 0.08 * Math.sin(time * cloud.speed * 1.1 + cloud.phase));

        const grad = ctx.createRadialGradient(cx, cy, radius * 0.05, cx, cy, radius);
        if (cloud.warm) {
          grad.addColorStop(0, `rgba(217, 123, 62, ${cloud.peakAlpha})`);
          grad.addColorStop(0.5, `rgba(217, 123, 62, ${cloud.peakAlpha * 0.36})`);
          grad.addColorStop(1, "rgba(217, 123, 62, 0)");
        } else {
          grad.addColorStop(0, `rgba(212, 212, 216, ${cloud.peakAlpha})`);
          grad.addColorStop(0.5, `rgba(212, 212, 216, ${cloud.peakAlpha * 0.32})`);
          grad.addColorStop(1, "rgba(212, 212, 216, 0)");
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layer B — Studio Lamp Volumetric Light Beam
      const isMobile = width < 768;
      const sway = Math.sin(time * 0.45) * 14;
      const lampX = isMobile ? width * 0.84 : width * 0.87;
      const lampY = isMobile ? height * 0.16 : height * 0.3;
      const targetX = (isMobile ? width * 0.42 : width * 0.56) + sway;
      const targetY = height * 1.04;
      const topHalfW = isMobile ? 16 : 22;
      const bottomHalfW = isMobile ? width * 0.36 : width * 0.22;

      // Subtle warmth boost when cursor hovers toward the studio lamp / chair side
      const hoverDist = Math.hypot(smoothPointer.x - (lampX + targetX) * 0.5, smoothPointer.y - (lampY + targetY) * 0.45);
      const hoverBoost = pointerActive
        ? Math.max(0, 1 - hoverDist / Math.max(width * 0.45, 240)) * 0.08
        : 0;
      const pulse = 0.86 + 0.14 * Math.sin(time * 0.85) + hoverBoost;

      ctx.save();
      ctx.globalCompositeOperation = "screen";

      // 1. Soft warm pulsing radial glow at the lamp head
      const glowRadius = isMobile ? 110 : 155;
      const lampGlow = ctx.createRadialGradient(
        lampX,
        lampY,
        4,
        lampX,
        lampY,
        glowRadius
      );
      lampGlow.addColorStop(0, `rgba(255, 228, 192, ${0.22 * pulse})`);
      lampGlow.addColorStop(0.45, `rgba(240, 160, 101, ${0.07 * pulse})`);
      lampGlow.addColorStop(1, "rgba(240, 160, 101, 0)");
      ctx.fillStyle = lampGlow;
      ctx.beginPath();
      ctx.arc(lampX, lampY, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // 2. Outer soft wide light cone
      drawBeamCone(ctx, lampX, lampY, targetX, targetY, topHalfW, bottomHalfW, [
        [0, `rgba(255, 224, 182, ${0.14 * pulse})`],
        [0.42, `rgba(240, 160, 101, ${0.065 * pulse})`],
        [0.78, `rgba(217, 123, 62, ${0.015 * pulse})`],
        [1, "rgba(217, 123, 62, 0)"],
      ]);

      // 3. Tighter, brighter inner core cone (~52% width of outer cone)
      drawBeamCone(
        ctx,
        lampX,
        lampY,
        targetX,
        targetY,
        topHalfW * 0.52,
        bottomHalfW * 0.52,
        [
          [0, `rgba(255, 238, 212, ${0.12 * pulse})`],
          [0.5, `rgba(245, 194, 140, ${0.045 * pulse})`],
          [1, "rgba(245, 194, 140, 0)"],
        ]
      );

      ctx.restore();

      // Layer C — Fine Studio Dust Motes Illuminated by the Beam
      for (const m of motes) {
        if (pointerActive) {
          const dx = m.x - smoothPointer.x;
          const dy = m.y - smoothPointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 140) {
            const push = (1 - dist / 140) * 0.55;
            m.x += (dx / dist) * push;
            m.y += (dy / dist) * push;
          }
        }

        m.x += m.vx + Math.sin(time * 0.9 + m.y * 0.014 + m.twinklePhase) * 0.14;
        m.y += m.vy;

        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
        if (m.x < -12) m.x = width + 12;
        if (m.x > width + 12) m.x = -12;

        const twinkle = 0.72 + 0.28 * Math.sin(time * m.twinkleSpeed + m.twinklePhase);
        const beamFactor = computeBeamFactor(
          m.x,
          m.y,
          lampX,
          lampY,
          targetX,
          targetY,
          topHalfW,
          bottomHalfW
        );

        if (beamFactor > 0.05) {
          const litAlpha = Math.min(0.92, (m.baseAlpha + beamFactor * 0.62) * twinkle);
          if (m.radius > 1.35 && beamFactor > 0.35) {
            const haloRadius = m.radius * 3.1;
            const halo = ctx.createRadialGradient(
              m.x,
              m.y,
              m.radius * 0.2,
              m.x,
              m.y,
              haloRadius
            );
            halo.addColorStop(0, `rgba(255, 232, 198, ${litAlpha * 0.52})`);
            halo.addColorStop(1, "rgba(255, 232, 198, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(m.x, m.y, haloRadius, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 232, 198, ${litAlpha})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(228, 228, 231, ${m.baseAlpha * twinkle})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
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
