"use client";

import { motion } from "motion/react";

/**
 * The screen change as a blur: the page goes soft and slowly blurs into the colour of the next screen
 * (white to black for Chris for Business and the phone search, black to white on the way back).
 * mode "in": clear page to solid colour. mode "out": solid colour back to a clear page.
 *
 * Two layers: one blurs whatever is behind it, the other is the colour, fading in a beat after the
 * blur starts, so you see the page melt before the colour takes over.
 */
export function BlurCover({
  color,
  mode = "in",
  duration = 0.7,
  onDone,
}: {
  color: string;
  mode?: "in" | "out";
  /** Seconds */
  duration?: number;
  onDone?: () => void;
}) {
  const goingIn = mode === "in";
  const clear = {
    backdropFilter: "blur(0px)",
    WebkitBackdropFilter: "blur(0px)",
  };
  const soft = {
    backdropFilter: "blur(28px)",
    WebkitBackdropFilter: "blur(28px)",
  };
  // On-screen change: a strong ease-in-out (Emil). Coming back out is a little quicker.
  const ease = [0.65, 0, 0.35, 1] as const;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0">
      <motion.div
        className="absolute inset-0"
        initial={goingIn ? clear : soft}
        animate={goingIn ? soft : clear}
        transition={{ duration, ease }}
      />
      <motion.div
        className="absolute inset-0"
        style={{ backgroundColor: color }}
        initial={{ opacity: goingIn ? 0 : 1 }}
        animate={{ opacity: goingIn ? 1 : 0 }}
        // The colour trails the blur going in, and leads it going out
        transition={{
          duration: duration * 0.8,
          ease,
          delay: goingIn ? duration * 0.2 : 0,
        }}
        onAnimationComplete={onDone}
      />
    </div>
  );
}
