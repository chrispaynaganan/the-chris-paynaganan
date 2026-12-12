"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/*
 * A tile from the Story view's drifting wall, larger. Arrow keys step through the wall,
 * Escape or a click outside closes it, and focus goes back to where it was.
 */
export function WallZoom({
  items,
  index,
  onIndex,
  onClose,
  name,
  fit = "cover",
}: {
  items: { src: string; label: string }[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  name: string;
  /** "contain" shows the whole image (the gallery's tall and wide pieces); the wall's tiles fill the frame */
  fit?: "cover" | "contain";
}) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const item = items[index];
  const step = (d: number) => onIndex((index + d + items.length) % items.length);

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prev;
      back?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onIndex((index + 1) % items.length);
      else if (e.key === "ArrowLeft") onIndex((index - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, items.length, onClose, onIndex]);

  const round =
    "bg-paper/15 hover:bg-paper/25 flex size-11 cursor-pointer items-center justify-center rounded-full text-paper transition duration-150 active:scale-95";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="bg-ink/70 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm md:p-10"
    >
      <motion.figure
        role="dialog"
        aria-modal="true"
        aria-label={`${name}: ${item.label}`}
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduce ? 1 : 0.98, transition: { duration: 0.15 } }}
        transition={{ type: "spring", duration: 0.35, bounce: 0.1 }}
        onClick={(e) => e.stopPropagation()}
        className="m-0 flex w-full max-w-5xl flex-col gap-4"
      >
        <div className={`rounded-panel relative aspect-3/2 overflow-hidden ${fit === "contain" ? "bg-stage" : "bg-placeholder"}`}>
          <Image key={item.src} src={item.src} alt={item.label} fill sizes="(min-width: 1024px) 64rem, 100vw" className={fit === "contain" ? "object-contain" : "object-cover"} priority unoptimized={item.src.startsWith("/nda/")} />
        </div>
        <figcaption className="text-paper flex items-center justify-between gap-4">
          <span className="text-sm">
            {item.label}
            <span className="text-on-dark-muted"> · {index + 1} of {items.length}</span>
          </span>
          <span className="flex items-center gap-2">
            <button type="button" onClick={() => step(-1)} aria-label="Previous" className={round}>
              <ChevronLeft aria-hidden strokeWidth={1.75} className="size-5" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next" className={round}>
              <ChevronRight aria-hidden strokeWidth={1.75} className="size-5" />
            </button>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className={round}>
              <X aria-hidden strokeWidth={1.75} className="size-5" />
            </button>
          </span>
        </figcaption>
      </motion.figure>
    </motion.div>
  );
}
