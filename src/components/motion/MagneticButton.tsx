"use client";

import { type PointerEvent, type ReactNode, useRef, useState } from "react";
import { useMotionPack } from "./MotionPackProvider";

export function MagneticButton({
  children,
  strength = 6,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const { flags, prefersReducedMotion } = useMotionPack();
  const ref = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const enabled = flags.spotlight && !prefersReducedMotion;

  function handlePointerMove(event: PointerEvent<HTMLSpanElement>) {
    if (!enabled || event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setOffset({
      x: Math.max(-strength, Math.min(strength, relX * strength)),
      y: Math.max(-strength, Math.min(strength, relY * strength)),
    });
  }

  function handlePointerLeave() {
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  }

  return (
    <span
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        enabled
          ? {
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
              transition: "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
            }
          : undefined
      }
      className={`inline-flex ${className}`}
    >
      {children}
    </span>
  );
}
