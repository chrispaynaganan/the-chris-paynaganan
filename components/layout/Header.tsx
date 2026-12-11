"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LazyMenu as GlassMenu } from "@/components/ui/LazyGlass";
import { Folder, Menu as MenuIcon, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useSearchDock } from "@/components/home/SearchDock";
import { GlassFill } from "@/components/ui/Glass";
import { SearchSuggestions } from "@/components/home/SearchSuggestions";
import { useSitePath } from "./useSitePath";

const ease = [0.2, 0.8, 0.2, 1] as const;

function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return scrolled;
}

/**
 * True once the page has scrolled past the hero (the element with id="hero"), so the header can
 * tighten up. Pages without a hero use any scroll at all.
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

/** Phones only: the links that don't fit, in a glass menu. */
function SiteMenu({
  calendly,
  enterpriseUrl,
  resumeUrl,
}: {
  calendly: string;
  enterpriseUrl: string;
  resumeUrl?: string;
}) {
  const router = useRouter();
  const open = (url: string) => window.open(url, "_blank", "noopener");
  return (
    <GlassMenu
      aria-label="Site menu"
      align="end"
      icon={<MenuIcon aria-hidden className="size-4.5" />}
      items={[
        { label: "About me", onSelect: () => router.push("/about") },
        ...(resumeUrl
          ? [{ label: "Résumé", onSelect: () => open(resumeUrl) }]
          : []),
        { label: "Process", onSelect: () => router.push("/business#process") },
        { label: "Systems", onSelect: () => router.push("/systems") },
        { label: "Gallery", onSelect: () => router.push("/gallery") },
        "separator",
        { label: "Contact", onSelect: () => router.push("/contact") },
        { label: "Book a virtual coffee", onSelect: () => open(calendly) },
        "separator",
        { label: "My stationery shop", onSelect: () => open(enterpriseUrl) },
      ]}
    />
  );
}

/** The one navbar on every page: logo and links centered, then search and Chris for Business. */
export function Header({
  calendly,
  enterpriseUrl,
  resumeUrl,
}: {
  linkedIn?: string;
  calendly: string;
  enterpriseUrl: string;
  resumeUrl?: string;
  photoUrl?: string;
}) {
  const pathname = useSitePath();
  const scrolled = useScrolled();
  const compact = usePastHero(pathname);
  const dark = pathname.startsWith("/business");
  const { query, setQuery, expanded, setExpanded, showResults } =
    useSearchDock();
  const reduce = useReducedMotion();

  // Switching sites with the navbar's briefcase/folder: a circle in the colour of the page you're
  // going to spreads from the icon until it covers the screen (black to Chris for Business, white
  // back to the portfolio), then the page changes underneath it and the colour lifts to show it.
  // The new page can't appear before the colour has reached it. Reduced motion: a normal link.
  const router = useRouter();
  const [reveal, setReveal] = useState<{
    x: number;
    y: number;
    r: number;
    to: "/business" | "/";
  } | null>(null);
  const switchSite = (e: React.MouseEvent<HTMLAnchorElement>) => {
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
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    setReveal({
      x,
      y,
      r: Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      ),
      to: dark ? "/" : "/business",
    });
  };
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
    "py-3 underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:decoration-current";

  // Escape closes the search
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setExpanded(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, setExpanded]);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      data-theme={dark ? "dark" : undefined}
      // Solid at the top of the page, frosted glass once the page scrolls under it. The blur sits on
      // the header itself: its view-transition name stops a layer inside it from blurring the page.
      className={cn(
        "sticky top-0 z-30 transition-colors duration-300",
        dark ? "text-paper" : "text-ink",
        scrolled
          ? dark
            ? "bg-ink/70 backdrop-blur-xl backdrop-saturate-150"
            : "bg-paper/70 backdrop-blur-xl backdrop-saturate-150"
          : dark
            ? "bg-ink"
            : "bg-paper",
      )}
    >
      <div
        className={cn(
          "max-w-site px-gutter mx-auto flex items-center justify-between gap-8 transition-all duration-200 ease-in-out md:justify-center",
          compact ? "h-13" : "h-15",
        )}
      >
        <Link href="/" aria-label="Chris Paynaganan, home" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- the SVG logo at its own size */}
          <img
            src="/brand/cp-logo.svg"
            alt=""
            width={38}
            height={18}
            className={cn(dark && "invert")}
          />
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-8 text-xs md:flex"
        >
          {links.map((l) =>
            l.external ? (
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
        </nav>

        {/* Phones: search and briefcase share a glass pill, the menu sits in its own glass circle */}
        <div className="flex items-center gap-3 md:gap-8">
          <div className="relative isolate flex h-11 items-center gap-5 rounded-full px-4 md:h-auto md:gap-8 md:px-0">
            {/* Glass behind the icons: it must never catch the taps meant for them */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 md:hidden"
            >
              <GlassFill dark={dark} />
            </span>
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
              aria-label="Search the projects"
              // 44px target around a 24px icon; the negative margin keeps the layout as designed
              className="-m-2.5 flex size-11 cursor-pointer items-center justify-center transition-transform duration-200 ease-in-out hover:scale-110"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- icon from the design */}
              <img
                src="/icons/search.svg"
                alt=""
                width={15}
                height={16}
                className={cn(dark && "invert")}
              />
            </button>
            {/* On Chris for Business the briefcase becomes a folder: back to the portfolio */}
            {/* Not prefetched as the page opens (Chris for Business is a heavy page to fetch on a
                phone while the portfolio loads); it starts loading when the icon is pointed at or touched,
                and the colour reveal covers the rest of the wait. */}
            <Link
              href={dark ? "/" : "/business"}
              prefetch={false}
              onPointerEnter={() => router.prefetch(dark ? "/" : "/business")}
              onTouchStart={() => router.prefetch(dark ? "/" : "/business")}
              onFocus={() => router.prefetch(dark ? "/" : "/business")}
              aria-label={dark ? "Back to the portfolio" : "Chris for Business"}
              onClick={switchSite}
              className="-m-2.5 flex size-11 items-center justify-center transition-transform duration-200 ease-in-out hover:scale-110"
            >
              {dark ? (
                <Folder
                  aria-hidden
                  className="text-paper size-5"
                  strokeWidth={1.5}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- icon from the design
                <img src="/icons/briefcase.svg" alt="" width={19} height={16} />
              )}
            </Link>
          </div>
          <div className="md:hidden">
            <SiteMenu
              calendly={calendly}
              enterpriseUrl={enterpriseUrl}
              resumeUrl={resumeUrl}
            />
          </div>
        </div>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {reveal && (
              <motion.div
                key="business-reveal"
                aria-hidden
                // The spread is a CSS animation (business-reveal in globals.css); motion only fades it out
                style={
                  {
                    "--reveal-x": `${reveal.x}px`,
                    "--reveal-y": `${reveal.y}px`,
                    "--reveal-r": `${reveal.r}px`,
                  } as React.CSSProperties
                }
                exit={{ opacity: 0, transition: { duration: 0.25, ease } }}
                onAnimationEnd={onCovered}
                className={cn(
                  "business-reveal fixed inset-0 z-50",
                  reveal.to === "/business" ? "bg-ink" : "bg-paper",
                )}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {expanded && (
              <motion.div
                key="search-backdrop"
                aria-hidden
                onClick={() => setExpanded(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-ink/25 fixed inset-0 z-20"
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="search"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease } }}
            transition={{ duration: 0.2, ease }}
            className="px-gutter text-ink absolute inset-x-0 top-full flex justify-center pt-3"
          >
            <div className="flex w-full max-w-3xl flex-col gap-3">
              <div className="border-line-strong bg-paper shadow-float flex h-12 items-center rounded-full border py-1 pr-1 pl-5">
                <label htmlFor="site-search" className="sr-only">
                  Search the diary
                </label>
                <input
                  id="site-search"
                  autoFocus
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && showResults()}
                  placeholder="Search the diary: project, industry or platform"
                  className="placeholder:text-muted min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label="Close search"
                  className="hover:bg-surface mx-1 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition"
                >
                  <X aria-hidden className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={showResults}
                  className="bg-ink text-paper flex h-10 shrink-0 cursor-pointer items-center rounded-full px-4 text-sm font-medium transition hover:scale-105 active:scale-97"
                >
                  Search
                </button>
              </div>
              <SearchSuggestions id="site-suggestions" onDone={showResults} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
