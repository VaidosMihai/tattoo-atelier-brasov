"use client";

import { type PointerEvent, type ReactNode, useRef, useState } from "react";
import { useMotionPack } from "./MotionPackProvider";

export function MagneticButton({
  children,
  strength = 12,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const { flags } = useMotionPack();
  const ref = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState({ x: 0, y: 0, active: false });

  const enabled = flags.spotlight;

  function handlePointerMove(event: PointerEvent<HTMLSpanElement>) {
    if (!enabled || event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setState({
      x: Math.max(-strength, Math.min(strength, relX * strength)),
      y: Math.max(-strength, Math.min(strength, relY * strength)),
      active: true,
    });
  }

  function handlePointerLeave() {
    if (state.active || state.x !== 0 || state.y !== 0) {
      setState({ x: 0, y: 0, active: false });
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
              transform: `translate3d(${state.x}px, ${state.y}px, 0) scale(${
                state.active ? 1.03 : 1
              })`,
              transition: "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
            }
          : undefined
      }
      className={`inline-flex ${className}`}
    >
      {children}
    </span>
  );
}
