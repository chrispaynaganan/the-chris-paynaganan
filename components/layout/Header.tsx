"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Folder } from "lucide-react";
import { cn } from "@/lib/cn";
import GradualBlur from "@/components/reactbits/GradualBlur";
import { useSearchDock } from "@/components/home/SearchDock";
import { NotchSuggestions, MobileSearchSheet } from "./NotchSearch";
import { LazyGlassSurface } from "@/components/ui/LazyGlass";
import { BlurCover } from "./BlurCover";
import { useSiteSwitch } from "./SiteSwitch";
import { useSitePath } from "./useSitePath";

/*
 * The navbar as a notch (Figma "Portfolio", Dec 2026).
 * Desktop (1280px+): a black notch hanging from the top edge, MacBook style. Past the hero it
 *   shrinks to logo + icons; pointing at it or tabbing into it opens it again. Search grows it
 *   down into a panel.
 * Tablet (768–1279px): two floating pills, links and tools. Search merges them into one panel.
 * Phones: logo and search on top, a tab bar and the briefcase at the bottom (MobileTabBar).
 * Every change of shape is a spring, and the contents swap through a short blur, the way
 * Dynamic Island does it. Under each bar a gradual blur (the scroll edge effect) softens the page,
 * reaching 10px past the bar: 59 + 10 on desktop, 82 + 10 on tablet, 64 + 10 on phones.
 */

// Apple's spring: easy to reason about, a little bounce (Emil: 0.1–0.3)
const spring = { type: "spring", duration: 0.5, bounce: 0.2 } as const;
const blurSwap = {
  initial: { opacity: 0, filter: "blur(6px)", scale: 0.96 },
  animate: { opacity: 1, filter: "blur(0px)", scale: 1 },
  exit: { opacity: 0, filter: "blur(6px)", scale: 0.96 },
};
const swapTransition = { duration: 0.25, ease: [0.2, 0.8, 0.2, 1] } as const;

/**
 * True once the page has scrolled past the hero (the element with id="hero"), so the notch can
 * shrink. Pages without a hero use any scroll at all.
 */
function usePastHero(pathname: string) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const on = () => {
      const hero = document.getElementById("hero");
      setPast(
        hero ? hero.getBoundingClientRect().bottom <= 60 : window.scrollY > 4,
      );
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [pathname]);
  return past;
}

function Icon({ src, w, h }: { src: string; w: number; h: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- icons from the design, at their own size
  return <img src={src} alt="" aria-hidden width={w} height={h} />;
}

// 44px targets around small icons; the negative margin keeps the layout as designed
const iconButton =
  "-m-2.5 flex size-11 shrink-0 cursor-pointer items-center justify-center transition-transform duration-200 ease-in-out hover:scale-110 active:scale-95";

/** The briefcase (or, on Chris for Business, the folder back to the portfolio) */
function SwitchLink({
  size,
  className,
}: {
  size: "desktop" | "tablet";
  className?: string;
}) {
  const { dark, href, switchSite, prefetch } = useSiteSwitch();
  return (
    <Link
      href={href}
      prefetch={false}
      onPointerEnter={prefetch}
      onTouchStart={prefetch}
      onFocus={prefetch}
      onClick={switchSite}
      aria-label={dark ? "Back to the portfolio" : "Chris for Business"}
      className={cn(iconButton, className)}
    >
      {dark ? (
        size === "desktop" ? (
          <Icon src="/icons/notch/folder-20.svg" w={20} h={16} />
        ) : (
          <Folder aria-hidden className="text-paper size-6" strokeWidth={1.5} />
        )
      ) : size === "desktop" ? (
        <Icon src="/icons/notch/briefcase-19.svg" w={19} h={16} />
      ) : (
        <Icon src="/icons/notch/briefcase-24.svg" w={24} h={20} />
      )}
    </Link>
  );
}

function SearchField({ id, big = false }: { id: string; big?: boolean }) {
  const { query, setQuery, showResults } = useSearchDock();
  return (
    <>
      <label htmlFor={id} className="sr-only">
        Search the diary
      </label>
      <input
        id={id}
        autoFocus
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && showResults()}
        placeholder="What are you looking for?"
        className={cn(
          "text-paper caret-paper placeholder:text-notch-hint min-w-0 flex-1 bg-transparent outline-none",
          big ? "text-sm" : "text-xs",
        )}
      />
    </>
  );
}

export function Header({
  resumeUrl,
}: {
  linkedIn?: string;
  calendly: string;
  enterpriseUrl: string;
  resumeUrl?: string;
  photoUrl?: string;
}) {
  const pathname = useSitePath();
  const pastHero = usePastHero(pathname);
  const { dark } = useSiteSwitch();
  const { expanded, setExpanded, showResults } = useSearchDock();
  const reduce = useReducedMotion();
  const [pointing, setPointing] = useState(false);
  const [focused, setFocused] = useState(false);
  // Phones: the blur that opens and closes the full-screen search
  const [cover, setCover] = useState<"in" | "out" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // A project page puts its own back, name, share and visit buttons in the phone's top corners
  const onProject = /^\/projects\/[^/]+$/.test(pathname);

  const shape = reduce ? { duration: 0 } : spring;
  const swap = reduce ? { duration: 0 } : swapTransition;
  // Desktop: past the hero the notch tucks in to logo + icons, unless someone is using it
  const tucked = pastHero && !pointing && !focused && !expanded;

  const links = [
    {
      href: "/",
      label: "Projects",
      on: pathname === "/" || pathname.startsWith("/projects"),
    },
    { href: "/gallery", label: "Gallery", on: pathname.startsWith("/gallery") },
    { href: "/about", label: "About Me", on: pathname.startsWith("/about") },
    ...(resumeUrl
      ? [{ href: resumeUrl, label: "Résumé", on: false, external: true }]
      : []),
    { href: "/business#process", label: "Process", on: false },
    { href: "/systems", label: "Systems", on: pathname.startsWith("/systems") },
  ];
  // py-3: a tall enough target for touch on iPads (the text alone is ~15px)
  const linkClass =
    "py-3 text-xs whitespace-nowrap underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:decoration-current";

  const navLinks = (
    <>
      {links.map((l) =>
        "external" in l && l.external ? (
          <a
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noopener"
            className={cn("font-light", linkClass)}
          >
            {l.label}
            <span className="sr-only"> (PDF, opens in a new tab)</span>
          </a>
        ) : (
          <Link
            key={l.label}
            href={l.href}
            aria-current={l.on ? "page" : undefined}
            className={cn(l.on ? "font-normal" : "font-light", linkClass)}
          >
            {l.label}
          </Link>
        ),
      )}
    </>
  );

  const logo = (
    <Link href="/" aria-label="Chris Paynaganan, home" className="shrink-0">
      <Icon src="/icons/notch/logo-white.svg" w={38} h={18} />
    </Link>
  );

  const searchButton = (size: "desktop" | "tablet") => (
    <button
      type="button"
      onClick={() => setExpanded(!expanded)}
      aria-expanded={expanded}
      aria-label="Search the projects"
      className={iconButton}
    >
      {size === "desktop" ? (
        <Icon src="/icons/notch/search-15.svg" w={15} h={16} />
      ) : (
        <Icon src="/icons/notch/search-20.svg" w={20} h={20} />
      )}
    </button>
  );

  // Escape closes the search
  useEffect(() => {
    if (!expanded && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setExpanded(false);
      setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, mobileOpen, setExpanded]);

  // Desktop and tablet: scrolling, even over the navbar, puts the search away and the navbar back
  useEffect(() => {
    if (!expanded) return;
    if (!window.matchMedia("(width >= 48rem)").matches) return;
    const startY = window.scrollY;
    const close = () => setExpanded(false);
    const onScroll = () => Math.abs(window.scrollY - startY) > 4 && close();
    window.addEventListener("wheel", close, { passive: true });
    window.addEventListener("touchmove", close, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", close);
      window.removeEventListener("touchmove", close);
      window.removeEventListener("scroll", onScroll);
    };
  }, [expanded, setExpanded]);

  // Phones: nothing scrolls behind the full-screen search
  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Phones: the page slowly blurs into black, then the search is there; closing blurs back out
  const openMobileSearch = () =>
    reduce ? setMobileOpen(true) : setCover("in");
  const closeMobileSearch = () => {
    setMobileOpen(false);
    if (!reduce) setCover("out");
  };
  const doneMobileSearch = () => {
    setMobileOpen(false);
    showResults();
  };

  return (
    <>
      {/* Space the fixed bars take at the top of the page */}
      <div
        aria-hidden
        className={cn("h-18 md:h-22 xl:h-15", dark && "bg-ink")}
      />

      {/* Scroll edge effect: the page blurs as it slides under the bars (10px past each bar) */}
      <GradualBlur
        target="page"
        position="top"
        height="4.3125rem"
        zIndex={29}
        className="hidden xl:block"
      />
      <GradualBlur
        target="page"
        position="top"
        height="5.75rem"
        zIndex={29}
        className="hidden md:block xl:hidden"
      />
      <GradualBlur
        target="page"
        position="top"
        height="calc(env(safe-area-inset-top) + 4.625rem)"
        zIndex={29}
        className="short:hidden md:hidden"
      />

      {/* One bar set shows per screen size; each keeps the "site-header" name so it stays put while pages slide */}
      <header data-theme={dark ? "dark" : undefined} className="contents">
        {/* ===== Desktop: the notch ===== */}
        <div
          style={{ viewTransitionName: "site-header" }}
          className="pointer-events-none fixed inset-x-0 top-0 z-30 hidden justify-center xl:flex"
        >
          <motion.div
            data-notch
            initial={false}
            animate={{
              width: expanded ? 625 : tucked ? 214 : 625,
              height: expanded ? 206 : 48,
            }}
            transition={shape}
            // Tucked, only the logo opens the notch back up: pointing at search or the business
            // icon keeps it small, so those can be used where they are
            onPointerLeave={() => setPointing(false)}
            // Keyboard focus opens it (so the links can be reached); a click's focus doesn't
            onFocus={(e) =>
              (e.target as HTMLElement).matches(":focus-visible") &&
              setFocused(true)
            }
            onBlur={(e) =>
              !e.currentTarget.contains(e.relatedTarget as Node | null) &&
              setFocused(false)
            }
            className="bg-notch text-paper pointer-events-auto relative rounded-b-3xl"
          >
            {/* The outward curves where the notch meets the top edge */}
            <span
              aria-hidden
              className="notch-flare-l absolute top-0 -left-6 size-6"
            />
            <span
              aria-hidden
              className="notch-flare-r absolute top-0 -right-6 size-6"
            />
            <div className="relative size-full overflow-hidden rounded-b-3xl">
              <AnimatePresence initial={false} mode="popLayout">
                {expanded ? (
                  <motion.div
                    key="search"
                    {...blurSwap}
                    transition={swap}
                    className="absolute inset-x-0 top-0 flex flex-col gap-4.5 px-6 pt-4"
                  >
                    <div className="flex h-9 items-center gap-6">
                      {logo}
                      <div className="flex flex-1 items-center gap-2.5 px-4">
                        <Icon src="/icons/notch/search-15.svg" w={15} h={16} />
                        <SearchField id="notch-search" />
                      </div>
                      <SwitchLink size="desktop" />
                    </div>
                    <NotchSuggestions onDone={showResults} />
                  </motion.div>
                ) : tucked ? (
                  <motion.div
                    key="tucked"
                    {...blurSwap}
                    transition={swap}
                    className="absolute inset-x-0 top-0 flex h-12 items-center justify-center gap-16.25"
                  >
                    <span
                      onPointerEnter={() => setPointing(true)}
                      className="flex"
                    >
                      {logo}
                    </span>
                    <div className="flex items-center gap-8">
                      {searchButton("desktop")}
                      <SwitchLink size="desktop" />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="open"
                    {...blurSwap}
                    transition={swap}
                    className="absolute inset-x-0 top-0 flex h-12 items-center justify-center gap-8"
                  >
                    <nav aria-label="Main" className="flex items-center gap-8">
                      {logo}
                      {navLinks}
                    </nav>
                    <div className="flex items-center gap-8">
                      {searchButton("desktop")}
                      <SwitchLink size="desktop" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* ===== Tablet: two pills that merge into one for search ===== */}
        <div
          style={{ viewTransitionName: "site-header" }}
          className="pointer-events-none fixed inset-x-0 top-8.5 z-30 hidden justify-center md:flex xl:hidden"
        >
          <div className="pointer-events-auto flex items-start gap-3.75">
            <motion.div
              data-notch
              initial={false}
              // When the tools pill melts away, the links pill slides over to the centre (half of 105 + 15)
              // A full pill (Figma: radius 30 on a 48px bar) that opens into a rounded panel for search.
              // The radius is animated rather than a class, so it stays a true circle, not a squircle.
              animate={{
                height: expanded ? 203 : 48,
                x: expanded ? 60 : 0,
                borderRadius: expanded ? 32 : 24,
              }}
              transition={shape}
              className="bg-notch text-paper relative w-134.5 overflow-hidden"
            >
              <AnimatePresence initial={false} mode="popLayout">
                {expanded ? (
                  <motion.div
                    key="search"
                    {...blurSwap}
                    transition={swap}
                    className="absolute inset-x-0 top-0 flex flex-col gap-6 pt-4"
                  >
                    <div className="flex h-5 items-center gap-8 px-5">
                      {logo}
                      <div className="flex flex-1 items-center gap-3.75">
                        <Icon src="/icons/notch/search-20.svg" w={20} h={20} />
                        <SearchField id="tablet-search" big />
                      </div>
                      <SwitchLink size="tablet" />
                    </div>
                    <div className="px-7">
                      <NotchSuggestions onDone={showResults} />
                    </div>
                  </motion.div>
                ) : (
                  <motion.nav
                    key="links"
                    aria-label="Main"
                    {...blurSwap}
                    transition={swap}
                    className="absolute inset-x-0 top-0 flex h-12 items-center justify-between px-5.25"
                  >
                    {logo}
                    {navLinks}
                  </motion.nav>
                )}
              </AnimatePresence>
            </motion.div>
            <motion.div
              initial={false}
              animate={
                expanded
                  ? { opacity: 0, scale: 0.6, filter: "blur(8px)", x: -40 }
                  : { opacity: 1, scale: 1, filter: "blur(0px)", x: 0 }
              }
              transition={shape}
              className={cn(
                "bg-notch flex h-12 w-26.25 items-center justify-center gap-5.5 rounded-full",
                expanded && "pointer-events-none",
              )}
              aria-hidden={expanded || undefined}
            >
              {searchButton("tablet")}
              <SwitchLink size="tablet" />
            </motion.div>
          </div>
        </div>

        {/* ===== Phones: logo and search on top (the tab bar is MobileTabBar) ===== */}
        <div className="md:hidden">
          {/* On short screens (phones held sideways) the top row scrolls away with the page */}
          <div
            style={{ viewTransitionName: "site-header" }}
            className={cn(
              "short:absolute fixed inset-x-0 top-0 z-30",
              onProject && "hidden",
            )}
          >
            <Link
              href="/"
              aria-label="Chris Paynaganan, home"
              className="safe-top-4 absolute left-6 flex size-12 items-center justify-center"
            >
              <Icon
                src={
                  dark
                    ? "/icons/notch/logo-white-mobile.svg"
                    : "/icons/notch/logo-black-mobile.svg"
                }
                w={38}
                h={18}
              />
            </Link>
            {dark ? (
              // Chris for Business: the same black liquid glass as the tab bar
              // Positioned by a wrapper: Glisse's glass sets its own position: relative
              <div className="safe-top-4 absolute right-4">
                <LazyGlassSurface className="glass-round size-12">
                  <button
                    id="mobile-search-button"
                    type="button"
                    onClick={openMobileSearch}
                    aria-expanded={mobileOpen}
                    aria-label="Search the projects"
                    className="relative flex size-full cursor-pointer items-center justify-center transition-transform duration-150 ease-out active:scale-95"
                  >
                    <Icon src="/icons/notch/search-20.svg" w={20} h={20} />
                  </button>
                </LazyGlassSurface>
              </div>
            ) : (
              <button
                id="mobile-search-button"
                type="button"
                onClick={openMobileSearch}
                aria-expanded={mobileOpen}
                aria-label="Search the projects"
                className="safe-top-4 bg-notch absolute right-4 flex size-12 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 active:scale-95"
              >
                <Icon src="/icons/notch/search-20.svg" w={20} h={20} />
              </button>
            )}
          </div>
          {mobileOpen && (
            <MobileSearchSheet
              onClose={closeMobileSearch}
              onDone={doneMobileSearch}
            />
          )}
        </div>
      </header>

      {typeof document !== "undefined" &&
        createPortal(
          <>
            {/* Desktop and tablet: the page dims behind the open search; a click outside closes it */}
            <AnimatePresence>
              {expanded && (
                <motion.div
                  key="search-backdrop"
                  aria-hidden
                  onClick={() => setExpanded(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className="bg-ink/25 fixed inset-0 z-20 hidden md:block"
                />
              )}
            </AnimatePresence>
            {cover && (
              <div className="fixed inset-0 z-50 md:hidden">
                <BlurCover
                  key={cover}
                  color="var(--color-notch)"
                  mode={cover}
                  // Search opens more often than the site switch, so it's quicker
                  duration={cover === "in" ? 0.45 : 0.35}
                  onDone={() => {
                    if (cover === "in") setMobileOpen(true);
                    setCover(null);
                  }}
                />
              </div>
            )}
          </>,
          document.body,
        )}
    </>
  );
}
