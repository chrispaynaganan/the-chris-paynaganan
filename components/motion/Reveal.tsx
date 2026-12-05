"use client";

import { motion, useReducedMotion } from "motion/react";

/** Rises and fades in the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = 18,
  scale,
  duration = 0.6,
  className,
  margin = "-80px",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  /** Start slightly smaller, e.g. 0.96 */
  scale?: number;
  duration?: number;
  className?: string;
  /** How far inside the screen it must be before it shows. Sideways scrollers use "0px 0px -80px 0px". */
  margin?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, ...(scale ? { scale } : {}) }}
      whileInView={{ opacity: 1, y: 0, ...(scale ? { scale: 1 } : {}) }}
      viewport={{ once: true, margin: margin as `${number}px` }}
      transition={{ duration, ease: [0.2, 0.8, 0.2, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
