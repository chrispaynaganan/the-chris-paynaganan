"use client";

import { useId } from "react";
import { motion } from "motion/react";

/**
 * Liquid "goo" spread, the transition from the Figma notch frames: a blob grows out of the tapped
 * icon, flings a couple of droplets, and melts into the notch until it covers the screen.
 * The liquid look is the blur trick behind Dynamic Island: shapes are blurred together, then the
 * blur's soft alpha is snapped back to a hard edge (feColorMatrix), so touching shapes merge.
 *
 * mode "grow": from the icon to the whole screen. mode "shrink": the reverse, back into the icon.
 */
export function GooReveal({
  x,
  y,
  color,
  mode = "grow",
  anchor,
  onDone,
}: {
  x: number;
  y: number;
  color: string;
  mode?: "grow" | "shrink";
  /** The notch's box, so the blob visibly pours out of it */
  anchor?: { x: number; y: number; width: number; height: number } | null;
  onDone?: () => void;
}) {
  const filterId = `goo-${useId().replace(/:/g, "")}`;
  const w = typeof window === "undefined" ? 1440 : window.innerWidth;
  const h = typeof window === "undefined" ? 900 : window.innerHeight;
  // Far enough to cover the furthest corner, plus the blur's soft edge
  const full = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 48;
  const grow = mode === "grow";
  // On-screen movement: a strong ease-in-out (Emil), long enough to read as liquid
  const ease = [0.65, 0, 0.35, 1] as const;
  const duration = grow ? 0.7 : 0.5;
  const reach = Math.min(w, 900);
  // Two droplets thrown off as the blob swells (the dots in the Figma frames)
  const drops = [
    { dx: -0.22 * reach, dy: 0.12 * reach, r: 10 },
    { dx: 0.12 * reach, dy: 0.02 * reach, r: 6 },
  ];

  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 size-full"
      width={w}
      height={h}
    >
      <defs>
        <filter
          id={filterId}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
          />
        </filter>
      </defs>
      {/* fill as a style, so CSS colour tokens (var(--color-…)) work */}
      <g filter={`url(#${filterId})`} style={{ fill: color }}>
        {anchor && (
          <rect
            x={anchor.x}
            y={anchor.y - 16}
            width={anchor.width}
            height={anchor.height + 16}
            rx={24}
          />
        )}
        <motion.circle
          cx={x}
          cy={y}
          initial={{ r: grow ? 14 : full }}
          animate={{ r: grow ? full : 0 }}
          transition={{ duration, ease }}
          onAnimationComplete={onDone}
        />
        {grow &&
          drops.map((d, i) => (
            <motion.circle
              key={i}
              initial={{ cx: x, cy: y, r: d.r }}
              animate={{ cx: x + d.dx, cy: y + d.dy, r: d.r * 0.6 }}
              transition={{ duration: duration * 0.75, ease }}
            />
          ))}
      </g>
    </svg>
  );
}
