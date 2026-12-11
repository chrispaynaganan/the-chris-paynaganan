"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { GooReveal } from "./GooReveal";
import { useSitePath } from "./useSitePath";

type SiteSwitch = {
  /** True on Chris for Business (the black site) */
  dark: boolean;
  /** Where the briefcase/folder goes */
  href: "/" | "/business";
  /** onClick for the briefcase/folder link: plays the goo, then changes site */
  switchSite: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Start loading the other site (pointer over, touch, focus) */
  prefetch: () => void;
};

const SwitchContext = createContext<SiteSwitch | null>(null);

export function useSiteSwitch() {
  const ctx = useContext(SwitchContext);
  if (!ctx) throw new Error("useSiteSwitch needs <SiteSwitchProvider>");
  return ctx;
}

type Reveal = {
  x: number;
  y: number;
  to: "/" | "/business";
  anchor: DOMRect | null;
};

/**
 * Switching between the portfolio and Chris for Business with the briefcase (or the folder on the
 * way back): the colour of the site you're going to pours out of the notch like liquid until it
 * covers the screen, the page changes underneath, then the colour lifts. Reduced motion: a plain link.
 */
export function SiteSwitchProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = useSitePath();
  const dark = pathname.startsWith("/business");
  const href = dark ? "/" : "/business";
  const router = useRouter();
  const reduce = useReducedMotion();
  const [reveal, setReveal] = useState<Reveal | null>(null);

  const prefetch = useCallback(() => router.prefetch(href), [router, href]);

  const switchSite = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (
        reduce ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      )
        return;
      e.preventDefault();
      const box = e.currentTarget.getBoundingClientRect();
      const notch = e.currentTarget.closest("[data-notch]");
      setReveal({
        x: box.left + box.width / 2,
        y: box.top + box.height / 2,
        to: href,
        anchor: notch ? notch.getBoundingClientRect() : null,
      });
    },
    [reduce, href],
  );

  const onCovered = () => {
    if (!reveal) return;
    router.push(reveal.to);
    // Lift the colour once the new page is on screen (or after 5s, whatever happens)
    const arrived =
      reveal.to === "/business" ? '[data-page="business"]' : "#hero";
    const started = Date.now();
    const check = () => {
      if (document.querySelector(arrived) || Date.now() - started > 5000)
        setReveal(null);
      else window.setTimeout(check, 30);
    };
    check();
  };

  return (
    <SwitchContext.Provider value={{ dark, href, switchSite, prefetch }}>
      {children}
      <AnimatePresence>
        {reveal && (
          <motion.div
            key="site-switch"
            aria-hidden
            exit={{
              opacity: 0,
              transition: { duration: 0.25, ease: [0.2, 0.8, 0.2, 1] },
            }}
            className="fixed inset-0 z-50"
          >
            <GooReveal
              x={reveal.x}
              y={reveal.y}
              color={
                reveal.to === "/business"
                  ? "var(--color-notch)"
                  : "var(--color-paper)"
              }
              // Only the black blob pours out of the (black) notch; the white one just spreads
              anchor={reveal.to === "/business" ? reveal.anchor : null}
              onDone={onCovered}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </SwitchContext.Provider>
  );
}
