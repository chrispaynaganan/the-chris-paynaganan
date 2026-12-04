"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Menu as GlassMenu } from "glisse";
import { Menu as MenuIcon, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { buttonClass, glassButtonClass } from "@/components/ui/button";
import { GlassFill } from "@/components/ui/Glass";
import { useSearchDock } from "@/components/home/SearchDock";
import { SearchSuggestions } from "@/components/home/SearchSuggestions";
import GradualBlur from "@/components/reactbits/GradualBlur";
import StarBorder from "@/components/reactbits/StarBorder";
import { Logo } from "./Logo";
import { useSitePath } from "./useSitePath";

const tabs = [
  { href: "/", label: "Projects", match: (p: string) => p === "/" || p.startsWith("/projects") },
  { href: "/gallery", label: "Gallery", match: (p: string) => p.startsWith("/gallery") },
];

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
      setPast(hero ? hero.getBoundingClientRect().bottom <= 56 : window.scrollY > 4);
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

/**
 * React Bits GradualBlur behind the sticky header: the page blurs progressively as it
 * slides under the bar, strongest at the top edge, and fades out a little below it.
 * It only appears once the page has scrolled, so nothing is blurred at the top.
 */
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

function SiteMenu({ linkedIn, calendly, enterpriseUrl, resumeUrl }: { linkedIn: string; calendly: string; enterpriseUrl: string; resumeUrl?: string }) {
  const router = useRouter();
  const open = (url: string) => window.open(url, "_blank", "noopener");
  return (
    <GlassMenu
      aria-label="Site menu"
      align="end"
      icon={<MenuIcon aria-hidden className="size-4.5" />}
      items={[
        { label: "About me", onSelect: () => router.push("/about") },
        { label: "Gallery", onSelect: () => router.push("/gallery") },
        "separator",
        { label: "Contact", onSelect: () => router.push("/contact") },
        { label: "Book a virtual coffee", onSelect: () => open(calendly) },
        ...(resumeUrl ? [{ label: "Résumé", onSelect: () => open(resumeUrl) }] : []),
        { label: "LinkedIn", onSelect: () => open(linkedIn) },
        "separator",
        { label: "Chris for Business", onSelect: () => router.push("/business") },
        "separator",
        { label: "My stationery shop", onSelect: () => open(enterpriseUrl) },
      ]}
    />
  );
}

export function Header({
  linkedIn,
  calendly,
  enterpriseUrl,
  resumeUrl,
  photoUrl,
}: {
  linkedIn: string;
  calendly: string;
  enterpriseUrl: string;
  resumeUrl?: string;
  photoUrl?: string;
}) {
  const pathname = useSitePath();
  const scrolled = useScrolled();
  const compact = usePastHero(pathname);
  const [hoverTab, setHoverTab] = useState<string | null>(null);
  const { docked, query, setQuery, expanded, setExpanded, showResults } = useSearchDock();
  const isBusiness = pathname.startsWith("/business");
  const showDock = pathname === "/" && docked;
  const isOpen = expanded && pathname === "/";

  // Escape closes the expanded search
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, setExpanded]);

  if (isBusiness) {
    return (
      <header
        style={{ viewTransitionName: "site-header" }}
        // The header sits above the black page, over the white <body>, so it carries its own black
        // until you scroll; then the gradual blur over the black page takes over.
        className={cn("sticky top-0 z-30 text-paper transition-colors duration-300", !scrolled && "bg-ink")}
      >
        <NavBlur on={scrolled} tint="color-mix(in srgb, var(--color-ink) 92%, transparent)" />
        <div className="mx-auto flex max-w-site flex-wrap items-center justify-between gap-4 px-gutter py-2">
          <Logo dark business photoUrl={photoUrl} />
          <nav aria-label="Business sections" className="hidden flex-wrap gap-5 text-sm font-medium md:flex">
            {[
              ["#bundles", "Bundles"],
              ["#addons", "Add-ons"],
              ["#process", "Process"],
              ["#faq", "FAQ"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="underline-offset-4 decoration-transparent transition hover:underline hover:decoration-paper">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/" transitionTypes={["nav-back"]} className="text-sm font-medium text-paper underline underline-offset-4 hover:decoration-2">
              Back to projects
            </Link>
            {/* React Bits StarBorder: a star of light laps the main call to action */}
            <StarBorder
              as="a"
              href="#inquire"
              theme="dark"
              color="#ffffff"
              trailColor="#ffffff"
              duration={4}
              direction="clockwise"
              stars={1}
              trailLength={0.3}
              thickness={1}
              radius={20}
              glow={0.6}
              hover="lap"
              clickPulse
              backgroundColor="var(--color-ink)"
              borderColor="color-mix(in srgb, var(--color-paper) 25%, transparent)"
              className="h-10 px-4 py-0 text-sm font-medium transition active:scale-97 lg:h-9"
            >
              Start a project
            </StarBorder>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-30"
    >
      <NavBlur on={scrolled} tint="color-mix(in srgb, var(--color-paper) 92%, transparent)" />
      {/* Past the hero: a soft shadow fades in and the bar tightens a little */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 shadow-float transition-opacity duration-200 ease-in-out",
          compact ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        className={cn(
          "mx-auto grid max-w-site grid-cols-2 items-center gap-4 px-gutter transition-all duration-200 ease-in-out md:grid-cols-3",
          compact ? "py-1" : "py-2",
        )}
      >
        <Logo photoUrl={photoUrl} />

        <div className="relative hidden min-h-10 items-center justify-center md:flex">
          <AnimatePresence mode="wait" initial={false}>
            {isOpen ? (
              <div key="open" className="absolute top-1/2 left-1/2 z-10 w-xs -translate-x-1/2 -translate-y-1/2 lg:w-md xl:w-xl">
                <motion.div
                  layoutId="header-search"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  className="flex h-10 items-center rounded-full border border-line-strong bg-paper py-1 pr-1 pl-4 shadow-float"
                >
                  <label htmlFor="header-search-input" className="sr-only">
                    Search the diary
                  </label>
                  <Search aria-hidden className="mr-2.5 size-4 shrink-0 text-muted" />
                  <input
                    id="header-search-input"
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
                  <button type="button" onClick={() => setExpanded(false)} aria-label="Close search" className="mx-1 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition hover:bg-surface">
                    <X aria-hidden className="size-4" />
                  </button>
                  <button type="button" onClick={showResults} className="relative isolate flex h-8 shrink-0 cursor-pointer items-center gap-1.5 overflow-hidden rounded-full px-3.5 text-sm font-medium text-ink transition active:scale-97">
                    <GlassFill variant="primary" radius={999} />
                    Search
                  </button>
                </motion.div>
              </div>
            ) : showDock ? (
              <motion.button
                key="dock"
                layoutId="header-search"
                type="button"
                onClick={() => setExpanded(true)}
                aria-expanded={isOpen}
                initial={{ opacity: 0, y: 14, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.92 }}
                transition={{ duration: 0.28, ease }}
                className="relative isolate flex h-10 cursor-pointer items-center gap-3 overflow-hidden rounded-full py-1 pr-1 pl-4 text-sm font-medium transition-shadow"
              >
                <GlassFill variant="secondary" radius={999} />
                <span className="max-w-48 truncate">{query || "Search the diary"}</span>
                <span className="h-5 w-px bg-line-strong" />
                <span className="text-muted">Product designer</span>
                <span className="flex size-8 items-center justify-center rounded-full bg-ink">
                  <Search aria-hidden className="size-3.5 stroke-3 text-paper" />
                </span>
              </motion.button>
            ) : (
              <motion.nav
                key="tabs"
                aria-label="Sections"
                onMouseLeave={() => setHoverTab(null)}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease }}
                className="flex items-center gap-1"
              >
                {tabs.map((t) => {
                  const on = t.match(pathname);
                  // The underline follows the pointer between tabs, then slides back to the current one
                  const activeHref = tabs.find((x) => x.match(pathname))?.href ?? null;
                  const lined = (hoverTab ?? activeHref) === t.href;
                  return (
                    <Link
                      key={t.href}
                      href={t.href}
                      onMouseEnter={() => setHoverTab(t.href)}
                      onFocus={() => setHoverTab(t.href)}
                      onBlur={() => setHoverTab(null)}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        "relative inline-flex h-10 items-center px-4 text-sm font-medium transition-colors",
                        on ? "text-ink" : "text-muted hover:text-ink",
                      )}
                    >
                      {t.label}
                      {lined && (
                        <motion.span layoutId="nav-underline" className="absolute inset-x-4 -bottom-1 h-0.5 rounded-full bg-ink" transition={{ duration: 0.25, ease }} />
                      )}
                    </Link>
                  );
                })}
                <Link href="/business" className="group inline-flex h-10 items-center gap-2 px-4 text-sm font-medium text-muted transition-colors hover:text-ink">
                  Chris
                  <span className="rounded bg-ink px-1.5 py-0.5 text-xs font-medium tracking-wider text-paper uppercase transition group-hover:-translate-y-px">
                    for Business
                  </span>
                </Link>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link href="/about" className={buttonClass("tertiary", "hidden lg:inline-flex")} aria-current={pathname.startsWith("/about") ? "page" : undefined}>
            About me
          </Link>
          <Link href="/contact" className={glassButtonClass("primary", "hidden sm:inline-flex")} aria-current={pathname.startsWith("/contact") ? "page" : undefined}><GlassFill variant="primary" />
            Let&apos;s talk
          </Link>
          <SiteMenu linkedIn={linkedIn} calendly={calendly} enterpriseUrl={enterpriseUrl} resumeUrl={resumeUrl} />
        </div>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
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
      {/* Suggestions float below the header as a card; the header itself stays the same height */}
      <AnimatePresence>
        {isOpen && (
          <div className="pointer-events-none absolute inset-x-0 top-full flex justify-center px-gutter pt-3">
            <div className="pointer-events-auto w-full max-w-3xl">
              <SearchSuggestions id="header-suggestions" onDone={showResults} />
            </div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
