"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/*
 * One menu in the project's menu bar, the way a Mac menu works: click the title to open it,
 * and while one menu is open, pointing at another title opens that one instead.
 * Arrow keys move through the items, Escape closes and hands focus back to the title.
 */

export type MenuEntry =
  | {
      kind: "radio";
      label: string;
      checked: boolean;
      shortcut?: string;
      onSelect: () => void;
    }
  | { kind: "action"; label: string; onSelect: () => void }
  | { kind: "link"; label: string; href: string; external?: boolean }
  | { kind: "separator"; id: string };

// Emil: dropdowns 150–250ms, strong ease-out, from scale 0.97 (never 0), out faster than in
const easeOut = [0.23, 1, 0.32, 1] as const;

/** The look every menu-bar title shares (menus, links and the Details button) */
/** The desktop bar inverts against the page (mix-blend-difference, white text), so its fills are
 *  dark here to come out light: notch #1b1b1b shows as #e4e4e4 over white, ink-soft as #dddddd. */
export const menuTitleClass =
  "flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-caption whitespace-nowrap transition-colors duration-150 hover:bg-ink-soft aria-expanded:bg-notch data-current:bg-notch";

/** Tablets and phones (Figma "Portfolio", tablet and phone frames): 48px tall, 14px medium, a grey pill when current */
export const touchTitleClass =
  "flex h-12 shrink-0 cursor-pointer items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 hover:bg-placeholder aria-expanded:bg-placeholder data-current:bg-placeholder";
/** The same on a dark Story stage (projects with black screens) */
export const touchTitleDarkClass =
  "flex h-12 shrink-0 cursor-pointer items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 hover:bg-paper/10 aria-expanded:bg-paper/15 data-current:bg-paper/15";

const itemClass =
  "flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-lg pr-3 pl-1.5 text-left text-caption outline-none hover:bg-notch hover:text-paper focus-visible:bg-notch focus-visible:text-paper menubar:h-7.5";

export function MenuBarMenu({
  id,
  title,
  open,
  current,
  entries,
  onToggle,
  onPointAt,
  onClose,
  titleClassName = menuTitleClass,
  alignEnd = false,
  portal = false,
}: {
  id: string;
  title: string;
  open: boolean;
  /** The page is showing this menu's view right now */
  current?: boolean;
  entries: MenuEntry[];
  onToggle: () => void;
  /** Pointer moved onto the title (opens it when another menu is already open) */
  onPointAt: () => void;
  onClose: () => void;
  /** menuTitleClass in the desktop bar, touchTitleClass on tablets and phones */
  titleClassName?: string;
  /** Open toward the left, for a menu near the right edge of a phone */
  alignEnd?: boolean;
  /** Draw the menu on the page itself, below its title: the desktop bar inverts its colours,
   *  and a menu inside it would be inverted too */
  portal?: boolean;
}) {
  const reduce = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // Where a portalled menu sits: under its title (the bar is fixed, so this holds while it's open)
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);
  useEffect(() => {
    if (!open || !portal) return;
    // The desktop bar and the tablet/phone row both hold these menus and share one "open" state;
    // only the copy whose title is on screen (not display: none) draws its menu
    const t = triggerRef.current;
    if (!t || t.offsetParent === null) return setAt(null);
    const r = t.getBoundingClientRect();
    setAt({ top: r.bottom + 6, left: r.left });
  }, [open, portal]);

  // Opening puts focus on the checked item (or the first one), like a native menu
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const items = list
      ? Array.from(list.querySelectorAll<HTMLElement>("[data-item]"))
      : [];
    (
      items.find((el) => el.getAttribute("aria-checked") === "true") ?? items[0]
    )?.focus({ preventScroll: true });
  }, [open, at]);

  const close = (refocus: boolean) => {
    onClose();
    if (refocus) triggerRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>("[data-item]") ?? [],
    );
    const at = items.indexOf(document.activeElement as HTMLElement);
    const move = (to: number) => {
      e.preventDefault();
      items[(to + items.length) % items.length]?.focus();
    };
    if (e.key === "ArrowDown") move(at + 1);
    else if (e.key === "ArrowUp") move(at - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(items.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") close(false);
  };

  const wrap = (node: React.ReactNode) =>
    portal && typeof document !== "undefined"
      ? createPortal(node, document.body)
      : node;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        data-current={current || undefined}
        onClick={onToggle}
        onPointerEnter={onPointAt}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            onToggle();
          }
        }}
        className={cn(titleClassName, "active:scale-97")}
      >
        {title}
      </button>
      {wrap(
        <AnimatePresence>
          {open && (!portal || at) && (
            <motion.div
              ref={listRef}
              id={id}
              role="menu"
              aria-label={title}
              onKeyDown={onKeyDown}
              initial={
                reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }
              }
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
                transition: { duration: 0.18, ease: easeOut },
              }}
              exit={{
                opacity: 0,
                transition: { duration: 0.12, ease: easeOut },
              }}
              // Grows from its title, not from the middle
              style={{
                transformOrigin: alignEnd ? "top right" : "top left",
                ...(portal && at
                  ? {
                      position: "fixed",
                      top: at.top,
                      left: at.left,
                      marginTop: 0,
                    }
                  : {}),
              }}
              data-project-menus
              // Solid, not glass: the bar behind it already blurs, and a blur inside a blur shows nothing
              className={cn(
                "border-card-line bg-paper text-ink shadow-float absolute top-full z-40 mt-1.5 flex w-60 flex-col rounded-xl border p-1.5",
                alignEnd ? "right-0" : "left-0",
              )}
            >
              {entries.map((entry) => {
                if (entry.kind === "separator") {
                  return (
                    <div
                      key={entry.id}
                      role="separator"
                      className="bg-line mx-2 my-1 h-px"
                    />
                  );
                }
                if (entry.kind === "link") {
                  const props = {
                    "data-item": true,
                    role: "menuitem",
                    tabIndex: -1,
                    onClick: () => close(false),
                    className: itemClass,
                  };
                  // The same empty check column as the other items, so every label lines up
                  const gap = (
                    <Check
                      aria-hidden
                      className="invisible size-3.5 shrink-0"
                    />
                  );
                  return entry.external ? (
                    <a
                      key={entry.label}
                      href={entry.href}
                      target="_blank"
                      rel="noopener"
                      {...props}
                    >
                      {gap}
                      {entry.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <Link key={entry.label} href={entry.href} {...props}>
                      {gap}
                      {entry.label}
                    </Link>
                  );
                }
                const radio = entry.kind === "radio";
                return (
                  <button
                    key={entry.label}
                    type="button"
                    data-item
                    tabIndex={-1}
                    role={radio ? "menuitemradio" : "menuitem"}
                    aria-checked={radio ? entry.checked : undefined}
                    onClick={() => {
                      entry.onSelect();
                      close(true);
                    }}
                    className={itemClass}
                  >
                    <Check
                      aria-hidden
                      strokeWidth={2}
                      className={cn(
                        "size-3.5 shrink-0",
                        !(radio && entry.checked) && "invisible",
                      )}
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {entry.label}
                    </span>
                    {radio && entry.shortcut && (
                      <span className="text-xs opacity-55">
                        {entry.shortcut}
                      </span>
                    )}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>,
      )}
    </div>
  );
}
