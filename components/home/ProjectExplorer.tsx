"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Switch } from "glisse";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Project } from "@/types/content";
import { Notice } from "@/components/ui/Notice";
import { useSearchDock } from "./SearchDock";
import { SearchSuggestions } from "./SearchSuggestions";
import { categoryIcons } from "./categoryIcons";
import { ProjectCard } from "./ProjectCard";

const ease = [0.2, 0.8, 0.2, 1] as const;

// How many cards sit in a row, so cards in the same row stagger left to right as the row scrolls in.
// Matches the grid: 1 column, sm 2, lg 3, xl 4.
const columnQueries = [
  ["(min-width: 80rem)", 4],
  ["(min-width: 64rem)", 3],
  ["(min-width: 40rem)", 2],
] as const;
function subscribeColumns(onChange: () => void) {
  const lists = columnQueries.map(([q]) => window.matchMedia(q));
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
}
function useColumns() {
  return useSyncExternalStore(
    subscribeColumns,
    () => columnQueries.find(([q]) => window.matchMedia(q).matches)?.[1] ?? 1,
    () => 1,
  );
}

export function ProjectExplorer({
  projects,
  categories,
  intro,
}: {
  projects: Project[];
  categories: readonly { id: string; label: string }[];
  /** Shown between the search bar and the categories (the page headline). */
  intro?: React.ReactNode;
}) {
  const { query, setQuery, cat, setCat, liveOnly, setLiveOnly, niche, setNiche, setDocked, inputRef } = useSearchDock();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const cols = useColumns();
  // Cards that have already risen in: they don't rise again after a filter brings them back
  const [revealed] = useState(() => new Set<string>());
  const q = query.trim().toLowerCase();

  // A link like /?shipped=1#results opens the grid with "Shipped only" already on
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("shipped") === "1") setLiveOnly(true);
  }, [setLiveOnly]);

  // When the big pill scrolls under the header, the compact one slides into the header
  useEffect(() => {
    const el = pillRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setDocked(!entry.isIntersecting), { rootMargin: "-56px 0px 0px 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      setDocked(false);
    };
  }, [setDocked]);

  // Close the suggestions on a click outside or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const shown = useMemo(
    () =>
      projects.filter((p) => {
        const inCat = cat === "all" || p.tags.includes(cat);
        const hay = `${p.name} ${p.kind} ${p.category} ${p.platform}`.toLowerCase();
        const inNiche = !niche || p.stamps.includes(niche.id);
        return inCat && inNiche && (!liveOnly || p.status === "live") && (!q || hay.includes(q));
      }),
    [projects, cat, q, liveOnly, niche],
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-center gap-5">
        <div ref={wrapRef} className="relative z-20 w-full max-w-3xl">
          <motion.div
            ref={pillRef}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease }}
            className={cn(
              "group/pill flex w-full items-center rounded-full border py-2 pr-2 transition duration-200",
              open ? "border-transparent bg-surface shadow-float" : "border-line-strong bg-paper shadow-float hover:shadow-float",
            )}
          >
            {/* The focused segment rises out of the grey bar on a white background, like Airbnb's */}
            <div className="relative -my-2 flex min-w-0 flex-1 items-center self-stretch py-2 pr-2 pl-6">
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 rounded-full bg-paper shadow-float transition-opacity duration-200 ease-in-out",
                  open ? "opacity-100" : "opacity-0",
                )}
              />
              <div className="relative flex min-w-0 flex-1 flex-col pr-2">
              <label htmlFor="project-search" className="text-xs font-medium">
                Search the diary
              </label>
              <input
                ref={inputRef}
                id="project-search"
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={open}
                aria-controls="home-suggestions"
                value={query}
                onFocus={() => setOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpen(true);
                }}
                onKeyDown={(e) => e.key === "Enter" && setOpen(false)}
                placeholder="Project, industry or platform"
                className="min-w-0 bg-transparent pt-0.5 text-sm outline-none placeholder:text-muted"
              />
              </div>
            <AnimatePresence>
              {query && (
                <motion.button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  className="relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-placeholder transition hover:bg-placeholder-alt"
                >
                  <X aria-hidden className="size-3.5 stroke-3" />
                </motion.button>
              )}
            </AnimatePresence>
            </div>
            <div className="hidden flex-col border-l border-line px-4 md:flex">
              <span className="text-xs font-medium">Role</span>
              <span className="text-sm text-muted">Product designer</span>
            </div>
            <div className="hidden flex-col border-l border-line px-4 md:flex">
              <span className="text-xs font-medium">Years</span>
              <span className="text-sm text-muted">2023–2026</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Show results"
              className="ml-2 flex h-12 min-w-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-3.5 text-sm font-medium text-paper transition-all duration-200 ease-in-out group-focus-within/pill:px-5 hover:scale-105"
            >
              <Search aria-hidden className="size-4.5 stroke-3" />
              <span className="hidden group-focus-within/pill:inline">Search</span>
            </button>
          </motion.div>
          <AnimatePresence>
            {open && (
              <div className="absolute inset-x-0 top-full pt-3">
                <SearchSuggestions id="home-suggestions" onDone={() => setOpen(false)} />
              </div>
            )}
          </AnimatePresence>
        </div>

        {intro && <div className="w-full pt-4">{intro}</div>}

        <div className="flex w-full items-center gap-6 border-t border-line">
          <div role="toolbar" aria-label="Filter by category" className="flex flex-1 justify-start gap-8 overflow-x-auto md:justify-center">
            {categories.map((c) => {
              const on = c.id === cat;
              const Icon = categoryIcons[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCat(c.id)}
                  aria-pressed={on}
                  className={cn(
                    "group/cat relative flex h-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 px-0.5 text-xs font-medium transition-colors",
                    on ? "text-ink" : "text-ink/55 hover:text-ink",
                  )}
                >
                  {Icon && (
                    <motion.span
                      key={on ? "on" : "off"}
                      className="flex transition-transform duration-200 ease-in-out group-hover/cat:-translate-y-0.5"
                      initial={false}
                      animate={on && !reduce ? { scale: [1, 1.22, 1], rotate: [0, -10, 0] } : { scale: 1, rotate: 0 }}
                      transition={{ duration: 0.5, ease }}
                    >
                      <Icon aria-hidden className="size-6" />
                    </motion.span>
                  )}
                  {c.label}
                  {on && (
                    <motion.span
                      layoutId="category-underline"
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-ink"
                      transition={{ duration: 0.25, ease }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          <div className="hidden shrink-0 items-center gap-3 rounded-full border border-line-strong py-2 pr-2 pl-5 lg:flex">
            <span id="live-only" className="text-sm font-medium">Shipped only</span>
            <Switch aria-labelledby="live-only" checked={liveOnly} onCheckedChange={setLiveOnly} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {niche && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="-mt-2 flex items-center gap-3">
            <span className="text-sm text-muted">Niche</span>
            <button
              type="button"
              onClick={() => setNiche(null)}
              className="flex h-8 cursor-pointer items-center gap-2 rounded-full bg-ink px-3.5 text-sm font-medium text-paper transition active:scale-97"
              aria-label={`Clear the ${niche.label} niche filter`}
            >
              {niche.label} <X aria-hidden className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div id="results" layout className="grid scroll-mt-20 grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((p, i) => (
            // Filtering: a short crossfade, and cards that stay slide smoothly into their new spots
            <motion.div
              key={p.slug}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease, layout: { duration: 0.3, ease } }}
            >
              {/* First time on screen: rises 16px, staggered 60ms across each row */}
              <motion.div
                initial={reduce || revealed.has(p.slug) ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, ease, delay: (i % cols) * 0.06 }}
                onAnimationComplete={() => revealed.add(p.slug)}
              >
                <ProjectCard project={p} index={i} />
              </motion.div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {shown.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Notice tone="info" role="status" className="max-w-xl">
              No entries match that yet. Try “healthcare”, “mobile” or “voice”.
            </Notice>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
