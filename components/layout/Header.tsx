"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Menu as GlassMenu } from "glisse";
import { Menu as MenuIcon, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useSearchDock } from "@/components/home/SearchDock";
import { SearchSuggestions } from "@/components/home/SearchSuggestions";
import GradualBlur from "@/components/reactbits/GradualBlur";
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
      setPast(hero ? hero.getBoundingClientRect().bottom <= 60 : window.scrollY > 4);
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

/** React Bits GradualBlur behind the sticky header, only once the page has scrolled. */
function NavBlur({ on, tint }: { on: boolean; tint: string }) {
  return (
    <GradualBlur
      position="top"
      target="parent"
      height="calc(100% + 3rem)"
      strength={3}
      layers={8}
      curve="bezier"
      exponential
      tint={tint}
      zIndex={-1}
      style={{ "--gradual-blur-reveal": on ? 1 : 0 } as React.CSSProperties}
    />
  );
}

/** Phones only: the links that don't fit, in a glass menu. */
function SiteMenu({ calendly, enterpriseUrl, resumeUrl }: { calendly: string; enterpriseUrl: string; resumeUrl?: string }) {
  const router = useRouter();
  const open = (url: string) => window.open(url, "_blank", "noopener");
  return (
    <GlassMenu
      aria-label="Site menu"
      align="end"
      icon={<MenuIcon aria-hidden className="size-4.5" />}
      items={[
        { label: "About me", onSelect: () => router.push("/about") },
        ...(resumeUrl ? [{ label: "Résumé", onSelect: () => open(resumeUrl) }] : []),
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
  const { query, setQuery, expanded, setExpanded, showResults } = useSearchDock();

  const links = [
    { href: "/", label: "Projects", on: pathname === "/" || pathname.startsWith("/projects") },
    { href: "/gallery", label: "Gallery", on: pathname.startsWith("/gallery") },
    { href: "/about", label: "About Me", on: pathname.startsWith("/about") },
    ...(resumeUrl ? [{ href: resumeUrl, label: "Résumé", on: false, external: true }] : []),
    { href: "/business#process", label: "Process", on: false },
    { href: "/systems", label: "Systems", on: pathname.startsWith("/systems") },
  ];
  const linkClass = "underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:decoration-current";

  // Escape closes the search
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, setExpanded]);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={cn("sticky top-0 z-30 transition-colors duration-300", dark ? "text-paper" : "text-ink", dark && !scrolled && "bg-ink", !dark && !scrolled && "bg-paper")}
    >
      <NavBlur
        on={scrolled}
        tint={dark ? "color-mix(in srgb, var(--color-ink) 92%, transparent)" : "color-mix(in srgb, var(--color-paper) 92%, transparent)"}
      />
      {/* Past the hero: a soft shadow fades in and the bar tightens a little */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 shadow-float transition-opacity duration-200 ease-in-out",
          compact && !dark ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        className={cn(
          "mx-auto flex max-w-site items-center justify-between gap-8 px-gutter transition-all duration-200 ease-in-out md:justify-center",
          compact ? "h-13" : "h-15",
        )}
      >
        <Link href="/" aria-label="Chris Paynaganan, home" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- the SVG logo at its own size */}
          <img src="/brand/cp-logo.svg" alt="" width={38} height={18} className={cn(dark && "invert")} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 text-xs md:flex">
          {links.map((l) =>
            l.external ? (
              <a key={l.label} href={l.href} target="_blank" rel="noopener" className={cn("font-light", linkClass)}>
                {l.label}
                <span className="sr-only"> (PDF, opens in a new tab)</span>
              </a>
            ) : (
              <Link key={l.label} href={l.href} aria-current={l.on ? "page" : undefined} className={cn(l.on ? "font-normal" : "font-light", linkClass)}>
                {l.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            aria-label="Search the projects"
            className="flex size-6 cursor-pointer items-center justify-center transition-transform duration-200 ease-in-out hover:scale-110"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- icon from the design */}
            <img src="/icons/search.svg" alt="" width={15} height={16} className={cn(dark && "invert")} />
          </button>
          <Link
            href="/business"
            aria-label="Chris for Business"
            aria-current={dark ? "page" : undefined}
            className="flex size-6 items-center justify-center transition-transform duration-200 ease-in-out hover:scale-110"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- icon from the design */}
            <img src="/icons/briefcase.svg" alt="" width={19} height={16} className={cn(dark && "invert")} />
          </Link>
          <div className="md:hidden">
            <SiteMenu calendly={calendly} enterpriseUrl={enterpriseUrl} resumeUrl={resumeUrl} />
          </div>
        </div>
      </div>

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
                className="fixed inset-0 z-20 bg-ink/25"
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
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease }}
            className="absolute inset-x-0 top-full flex justify-center px-gutter pt-3 text-ink"
          >
            <div className="flex w-full max-w-3xl flex-col gap-3">
              <div className="flex h-12 items-center rounded-full border border-line-strong bg-paper py-1 pr-1 pl-5 shadow-float">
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
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label="Close search"
                  className="mx-1 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition hover:bg-surface"
                >
                  <X aria-hidden className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={showResults}
                  className="flex h-10 shrink-0 cursor-pointer items-center rounded-full bg-ink px-4 text-sm font-medium text-paper transition hover:scale-105 active:scale-97"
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
