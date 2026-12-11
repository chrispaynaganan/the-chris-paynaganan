"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { categories, inCategory, platformOf, type PlatformKind } from "@/lib/categories";
import type { Project, ProjectStatus } from "@/types/content";
import { Notice } from "@/components/ui/Notice";
import { useSearchDock } from "./SearchDock";
import { ProjectCard } from "./ProjectCard";

const ease = [0.2, 0.8, 0.2, 1] as const;

// How many cards sit in a row, so cards in the same row stagger left to right as the row scrolls in.
// Matches the grid: 2 columns on phones, md (tablets) 3, xl 4.
const columnQueries = [
  ["(min-width: 80rem)", 4],
  ["(min-width: 48rem)", 3],
] as const;
function subscribeColumns(onChange: () => void) {
  const lists = columnQueries.map(([q]) => window.matchMedia(q));
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
}
function useColumns() {
  return useSyncExternalStore(
    subscribeColumns,
    () => columnQueries.find(([q]) => window.matchMedia(q).matches)?.[1] ?? 2,
    () => 2,
  );
}

const platforms: { id: PlatformKind; label: string }[] = [
  { id: "web", label: "Web" },
  { id: "mobile", label: "Mobile" },
  { id: "hybrid", label: "Hybrid" },
];
const statuses: { id: ProjectStatus; label: string }[] = [
  { id: "not-shipped", label: "Not shipped" },
  { id: "handed-off", label: "Handed off" },
  { id: "live", label: "Live" },
];

/** A small grey track of chips; the picked one sits on a white thumb. Tap it again to clear. */
function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T | null;
  onChange: (v: T | null) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex shrink-0 items-center gap-0.5 rounded-full bg-chip-track p-1 whitespace-nowrap">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? null : o.id)}
            className={cn(
              "relative cursor-pointer rounded-full px-3 py-2 text-sm font-medium transition-colors duration-150 md:px-1.5 md:py-1.25 md:text-2xs",
              on ? "text-chip-on" : "text-ink hover:text-chip-on",
            )}
          >
            {on && <motion.span layoutId={`chip-${label}`} className="absolute inset-0 rounded-full bg-paper shadow-chip" transition={{ duration: 0.25, ease }} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ProjectExplorer({
  projects,
  intro,
}: {
  projects: Project[];
  /** The page headline, above the categories. */
  intro?: React.ReactNode;
}) {
  const { query, setQuery, cat, setCat, platform, setPlatform, status, setStatus, setLiveOnly, niche, setNiche } = useSearchDock();
  const reduce = useReducedMotion();
  const cols = useColumns();
  // Cards that have already risen in: they don't rise again after a filter brings them back
  const [revealed] = useState(() => new Set<string>());
  const q = query.trim().toLowerCase();

  // A link like /?shipped=1#results opens the grid with only live projects
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("shipped") === "1") setLiveOnly(true);
  }, [setLiveOnly]);

  const shown = useMemo(
    () =>
      projects.filter((p) => {
        const hay = `${p.name} ${p.kind} ${p.category} ${p.platform}`.toLowerCase();
        return (
          inCategory(p, cat) &&
          (!platform || platformOf(p.platform) === platform) &&
          (!status || p.status === status) &&
          (!niche || p.stamps.includes(niche.id)) &&
          (!q || hay.includes(q))
        );
      }),
    [projects, cat, platform, status, q, niche],
  );
  const catLabel = categories.find((c) => c.id === cat)?.label;

  return (
    <div className="flex flex-col">
      {intro}

      <div role="toolbar" aria-label="Filter by category" className="-mx-gutter flex gap-8 overflow-x-auto px-gutter pt-11 pb-2">
        {categories.map((c) => {
          const on = c.id === cat;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              aria-pressed={on}
              className={cn(
                "group/cat flex shrink-0 cursor-pointer flex-col items-center gap-2 text-xs font-medium transition-colors duration-200",
                on ? "text-ink" : "text-ink/55 hover:text-ink",
              )}
            >
              <span className="flex h-15 items-end transition-transform duration-200 ease-in-out group-hover/cat:-translate-y-0.5">
                <Image
                  src={c.image}
                  alt=""
                  aria-hidden
                  width={c.id === "all" ? 57 : 61}
                  height={61}
                  className={cn("h-15 w-auto object-contain transition-opacity duration-200", on ? "opacity-100" : "opacity-80 group-hover/cat:opacity-100")}
                />
              </span>
              {c.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-7 md:gap-4">
        <ChipGroup label="Platform" options={platforms} value={platform} onChange={setPlatform} />
        <ChipGroup label="Status" options={statuses} value={status} onChange={setStatus} />
        <AnimatePresence>
          {(q || niche) && (
            <motion.button
              type="button"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              onClick={() => {
                setQuery("");
                setNiche(null);
              }}
              aria-label="Clear the search"
              className="flex h-7 cursor-pointer items-center gap-1.5 rounded-full bg-ink px-3 text-xs font-medium text-paper transition active:scale-97"
            >
              {q ? `“${query.trim()}”` : niche?.label} <X aria-hidden className="size-3" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <motion.div id="results" layout className="grid scroll-mt-24 grid-cols-2 gap-x-3 gap-y-6 pt-8 md:gap-x-4 md:gap-y-8 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-5 xl:gap-y-10">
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
              {/* First time on screen: rises 16px, staggered 60ms across each row. The first four are
                  already on screen when the page opens, so they show straight away instead of waiting
                  for JavaScript (one of their photos is the largest thing on screen). */}
              <motion.div
                initial={reduce || i < 4 || revealed.has(p.slug) ? false : { opacity: 0, y: 16 }}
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
              {cat !== "all" && !q && !platform && !status
                ? `No ${catLabel?.toLowerCase()} entries yet. Have a project in this space? Let’s talk.`
                : "No entries match these filters yet. Try clearing one."}
            </Notice>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
