"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { fill, type Label } from "./colors";

const MENU_WIDTH = 208; // w-52
const GAP = 6;
const EDGE = 12;

/**
 * A Monday status cell: the colored label fills the cell (as a pill); click it to pick another.
 * The menu is drawn on <body>, so a board's rounded, scrolling table can never clip it,
 * and it opens upward when there isn't room below.
 */
export function StatusCell({
  value,
  labels,
  onChange,
  label,
  className,
}: {
  value: string;
  labels: Label[];
  onChange: (v: string) => void;
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number; up: boolean } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const current = labels.find((l) => l.value === value) ?? labels[0];

  const place = useCallback(() => {
    const b = button.current?.getBoundingClientRect();
    if (!b) return;
    const height = menu.current?.offsetHeight ?? labels.length * 42 + 16;
    const below = window.innerHeight - b.bottom - GAP - EDGE;
    const up = below < height && b.top - GAP - EDGE > below;
    const left = Math.min(Math.max(EDGE, b.left + b.width / 2 - MENU_WIDTH / 2), window.innerWidth - MENU_WIDTH - EDGE);
    setPos(up ? { left, bottom: window.innerHeight - b.top + GAP, up } : { left, top: b.bottom + GAP, up });
  }, [labels.length]);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!button.current?.contains(t) && !menu.current?.contains(t)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    // Follow the cell when the board scrolls or the window resizes
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  return (
    <div className={cn("h-full w-full", className)}>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current?.label}`}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-full w-full cursor-pointer items-center justify-center rounded-full px-3 text-sm transition hover:brightness-95 active:scale-97",
          current && fill[current.color],
          open && "ring-2 ring-studio-primary ring-offset-1",
        )}
      >
        <span className="truncate">{current?.label}</span>
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && pos && (
              <motion.ul
                ref={menu}
                role="listbox"
                aria-label={label}
                initial={{ opacity: 0, y: pos.up ? 4 : -4, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: pos.up ? 4 : -4, scale: 0.97 }}
                transition={{ duration: 0.14 }}
                style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: MENU_WIDTH, transformOrigin: pos.up ? "bottom center" : "top center" }}
                className="fixed z-60 flex flex-col gap-1.5 rounded-2xl border border-studio-line-soft bg-paper p-2 font-studio text-studio-text shadow-float"
              >
                {labels.map((l) => {
                  const on = l.value === value;
                  return (
                    <li key={l.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={on}
                        onClick={() => {
                          onChange(l.value);
                          setOpen(false);
                        }}
                        className={cn("relative flex h-9 w-full cursor-pointer items-center justify-center rounded-full text-sm transition hover:brightness-95 active:scale-97", fill[l.color])}
                      >
                        {l.label}
                        {on && <Check aria-hidden className="absolute right-3 size-4" />}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

/** A read-only label pill (Kanban cards, panel headers). */
export function Pill({ labels, value, className }: { labels: Label[]; value: string; className?: string }) {
  const l = labels.find((x) => x.value === value) ?? labels[0];
  return <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-medium", l && fill[l.color], className)}>{l?.label}</span>;
}
