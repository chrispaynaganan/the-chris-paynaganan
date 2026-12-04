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
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  /** Start slightly smaller, e.g. 0.96 */
  scale?: number;
  duration?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, ...(scale ? { scale } : {}) }}
      whileInView={{ opacity: 1, y: 0, ...(scale ? { scale: 1 } : {}) }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration, ease: [0.2, 0.8, 0.2, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
