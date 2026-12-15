"use client";

import { motion, useReducedMotion } from "framer-motion";
import { type ReactNode, useEffect, useRef, useState } from "react";

interface MotionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function MotionReveal({
  children,
  className = "",
  delay = 0,
}: MotionRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Start visible so SSR HTML and above-the-fold routes (/preturi, /aftercare)
  // never get trapped at opacity: 0 on mobile or short viewports.
  const [hiddenBelowFold, setHiddenBelowFold] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) {
      setHiddenBelowFold(false);
      return;
    }

    const isNearViewport = () => {
      const rect = el.getBoundingClientRect();
      return rect.top <= window.innerHeight + 120;
    };

    if (isNearViewport()) {
      setHiddenBelowFold(false);
      return;
    }

    setHiddenBelowFold(true);

    let observer: IntersectionObserver | null = null;
    const reveal = () => {
      setHiddenBelowFold(false);
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      window.removeEventListener("scroll", onCheck);
      window.removeEventListener("resize", onCheck);
    };

    const onCheck = () => {
      if (isNearViewport()) {
        reveal();
      }
    };

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting) || isNearViewport()) {
            reveal();
          }
        },
        { threshold: 0, rootMargin: "120px 0px 120px 0px" }
      );
      observer.observe(el);
    }

    window.addEventListener("scroll", onCheck, { passive: true });
    window.addEventListener("resize", onCheck, { passive: true });

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("scroll", onCheck);
      window.removeEventListener("resize", onCheck);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={hiddenBelowFold ? { opacity: 0, y: 16 } : { opacity: 1, y: 0 }}
      transition={
        hiddenBelowFold
          ? { duration: 0 }
          : { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
