"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

const SHAPES = "path, line, circle, rect, polyline, polygon, ellipse";

/**
 * Draws a line icon in with its stroke the first time it scrolls into view.
 * The icon renders normally first (no JS, reduced motion), and only hides once it's measured.
 */
export function DrawIcon({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      delete el.dataset.draw;
      return;
    }
    if (el.dataset.draw === "drawn") return;
    el.querySelectorAll(SHAPES).forEach((s) =>
      s.setAttribute("pathLength", "1"),
    );
    el.dataset.draw = "ready";
  }, [reduce]);

  useEffect(() => {
    const el = ref.current;
    if (!inView || reduce || !el) return;
    const t = setTimeout(() => {
      el.dataset.draw = "drawn";
    }, delay + 16);
    return () => clearTimeout(t);
  }, [inView, reduce, delay]);

  return (
    <span ref={ref} className={cn("draw-icon inline-flex", className)}>
      {children}
    </span>
  );
}
