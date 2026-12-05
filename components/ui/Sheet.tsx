"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

// Sheets can open on top of each other (a preview over the bundle builder): Escape and the
// page-scroll lock only belong to the one on top.
const stack: symbol[] = [];

const widths = {
  md: "md:max-w-2xl",
  lg: "md:max-w-4xl",
  xl: "md:max-w-6xl",
} as const;

/**
 * A modal sheet: slides up from the bottom on phones, pops up in the center on larger screens.
 * `dark` for the black business page; `size` sets how wide it gets from tablets up, and a change
 * of size animates (the bundle builder widens to show its preview).
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  dark = false,
  size = "md",
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  dark?: boolean;
  size?: keyof typeof widths;
  /** Pinned under the scrolling content, e.g. a running total and its button */
  footer?: React.ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const me = Symbol("sheet");
    stack.push(me);
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stack[stack.length - 1] === me) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      stack.splice(stack.indexOf(me), 1);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus();
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
          <motion.div
            aria-hidden
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
              "absolute inset-0",
              dark ? "bg-ink/70 backdrop-blur-xs" : "bg-ink/50",
            )}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            layout
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className={cn(
              "shadow-float md:rounded-panel relative flex max-h-11/12 w-full flex-col overflow-hidden rounded-t-3xl md:max-h-full",
              widths[size],
              dark
                ? "border-paper/15 bg-ink text-paper border"
                : "bg-paper text-ink",
            )}
          >
            <motion.div
              layout="position"
              className={cn(
                "flex shrink-0 items-center gap-3 border-b px-4 py-3",
                dark ? "border-paper/15" : "border-line",
              )}
            >
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close"
                className={cn(
                  "flex size-10 cursor-pointer items-center justify-center rounded-full transition",
                  dark ? "hover:bg-paper/10" : "hover:bg-surface",
                )}
              >
                <X aria-hidden className="size-4.5" />
              </button>
              <span className="font-medium">{title}</span>
            </motion.div>
            <motion.div
              layout="position"
              className="min-h-0 flex-1 overflow-y-auto px-6 py-6 md:px-8"
            >
              {children}
            </motion.div>
            {footer && (
              <motion.div
                layout="position"
                className={cn(
                  "shrink-0 border-t px-6 py-4 md:px-8",
                  dark ? "border-paper/15" : "border-line",
                )}
              >
                {footer}
              </motion.div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
