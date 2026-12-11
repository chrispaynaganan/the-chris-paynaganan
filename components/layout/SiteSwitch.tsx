"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "motion/react";
import { BlurCover } from "./BlurCover";
import { useSitePath } from "./useSitePath";

type SiteSwitch = {
  /** True on Chris for Business (the black site) */
  dark: boolean;
  /** Where the briefcase/folder goes */
  href: "/" | "/business";
  /** onClick for the briefcase/folder link: blurs into the other site's colour, then changes site */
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

type Cover = { to: "/" | "/business"; mode: "in" | "out" };

/**
 * Switching between the portfolio and Chris for Business with the briefcase (or the folder on the
 * way back): the page slowly blurs into the colour of the site you're going to (white to black, or
 * black to white), the page changes underneath, then the new page blurs back into focus.
 * Reduced motion: a plain link.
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
  const [cover, setCover] = useState<Cover | null>(null);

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
      setCover({ to: href, mode: "in" });
    },
    [reduce, href],
  );

  const onCoverDone = () => {
    if (!cover) return;
    if (cover.mode === "out") return setCover(null);
    // Covered: change site, then blur back into focus once the new page is on screen (or after 5s)
    const to = cover.to;
    router.push(to);
    const arrived = to === "/business" ? '[data-page="business"]' : "#hero";
    const started = Date.now();
    const check = () => {
      if (document.querySelector(arrived) || Date.now() - started > 5000)
        setCover({ to, mode: "out" });
      else window.setTimeout(check, 30);
    };
    check();
  };

  return (
    <SwitchContext.Provider value={{ dark, href, switchSite, prefetch }}>
      {children}
      {cover && (
        <div className="fixed inset-0 z-50">
          <BlurCover
            // keyed by mode, so "out" starts fresh from the covered state
            key={cover.mode}
            color={
              cover.to === "/business"
                ? "var(--color-notch)"
                : "var(--color-paper)"
            }
            mode={cover.mode}
            duration={cover.mode === "in" ? 0.7 : 0.5}
            onDone={onCoverDone}
          />
        </div>
      )}
    </SwitchContext.Provider>
  );
}
