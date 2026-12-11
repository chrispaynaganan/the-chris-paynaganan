"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { categories } from "@/lib/categories";
import { useSearchDock } from "@/components/home/SearchDock";

/* Search inside the notch (Figma "Portfolio" navbar, Dec 2026): what's suggested and the projects
   to jump to, on the notch's black. Desktop and tablet show two columns; phones stack them. */

// The three categories the design suggests before anything is typed
const SUGGESTED = ["saas", "health", "portfolio"];
// Shorter names where the design uses them
const SHORT: Record<string, string> = { portfolio: "Portfolio" };

const ease = [0.2, 0.8, 0.2, 1] as const;

function useSuggestions(onDone: () => void) {
  const { projects, query, setQuery, setCat, setLiveOnly } = useSearchDock();
  const q = query.trim().toLowerCase();
  const cats = (
    q
      ? categories.filter(
          (c) => c.id !== "all" && c.label.toLowerCase().includes(q),
        )
      : categories.filter((c) => SUGGESTED.includes(c.id))
  ).slice(0, 3);
  const matches = projects
    .filter(
      (p) =>
        !q ||
        `${p.name} ${p.kind} ${p.category} ${p.platform}`
          .toLowerCase()
          .includes(q),
    )
    .slice(0, q ? 4 : 2);
  const live = () => {
    setLiveOnly(true);
    setCat("all");
    setQuery("");
    onDone();
  };
  const pick = (id: string) => {
    setCat(id);
    setQuery("");
    onDone();
  };
  return { q, query, cats, matches, live, pick };
}

/** One suggested search: on hover or keyboard focus it lights up green, like a status pill. */
function SuggestionRow({
  label,
  onClick,
  wide = false,
}: {
  label: string;
  onClick: () => void;
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group text-on-dark-muted hover:bg-live hover:text-live-text focus-visible:bg-live focus-visible:text-live-text -ml-2 flex cursor-pointer items-center justify-between rounded-full pr-3 pl-2 text-left transition-colors duration-150 focus-visible:outline-none",
        wide ? "h-7 w-full" : "h-5 w-31.5",
      )}
    >
      {/* The size sits on its own element: cn() reads "text-mini" as a colour and would drop it */}
      <span className="text-mini">{label}</span>
      {/* eslint-disable-next-line @next/next/no-img-element -- icon from the design */}
      <img
        src="/icons/notch/arrow-white.svg"
        alt=""
        width={8}
        height={8}
        className="group-hover:hidden group-focus-visible:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- icon from the design */}
      <img
        src="/icons/notch/arrow-dark.svg"
        alt=""
        width={8}
        height={8}
        className="hidden group-hover:block group-focus-visible:block"
      />
    </button>
  );
}

function ProjectLink({
  slug,
  name,
  kind,
  onDone,
}: {
  slug: string;
  name: string;
  kind: string;
  onDone: () => void;
}) {
  return (
    <Link
      href={`/projects/${slug}`}
      transitionTypes={["nav-forward"]}
      onClick={onDone}
      className="group flex flex-col gap-0.5 py-1"
    >
      <span className="text-mini text-paper font-medium underline decoration-transparent underline-offset-2 transition-colors duration-150 group-hover:decoration-current">
        {name}
      </span>
      <span className="text-mini text-on-dark-muted">{kind}</span>
    </Link>
  );
}

/** Desktop and tablet: "Suggested" on the left (230px), "Jump straight to a project" on the right. */
export function NotchSuggestions({ onDone }: { onDone: () => void }) {
  const { q, query, cats, matches, live, pick } = useSuggestions(onDone);
  return (
    <div role="region" aria-label="Search suggestions" className="flex">
      <div className="flex w-57.5 shrink-0 flex-col gap-2.5">
        <span className="text-on-dark-muted text-xs font-medium">
          Suggested
        </span>
        <div className="flex flex-col gap-1">
          {!q && <SuggestionRow label="Live projects" onClick={live} />}
          {cats.map((c) => (
            <SuggestionRow
              key={c.id}
              label={SHORT[c.id] ?? c.label}
              onClick={() => pick(c.id)}
            />
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="text-on-dark-muted text-xs font-medium">
          {q ? "Matching projects" : "Jump straight to a project"}
        </span>
        {matches.length === 0 && (
          <span className="text-mini text-on-dark-muted">
            No projects match “{query}”.
          </span>
        )}
        <div className="flex flex-col gap-4.5">
          {matches.map((p) => (
            <ProjectLink
              key={p.slug}
              slug={p.slug}
              name={p.name}
              kind={p.kind}
              onDone={onDone}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Phones: the full-screen search the goo opens into, sections stacked. */
export function MobileSearchSheet({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: () => void;
}) {
  const { query, setQuery, showResults } = useSearchDock();
  const { q, cats, matches, live, pick } = useSuggestions(onDone);
  const reduce = useReducedMotion();
  // The content settles in with the Dynamic Island blur, a beat after the black has filled the screen
  const appear = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, filter: "blur(6px)", y: 6 },
          animate: { opacity: 1, filter: "blur(0px)", y: 0 },
          transition: { duration: 0.3, ease, delay: 0.04 * i },
        };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className="bg-notch text-paper fixed inset-0 z-50 overflow-y-auto md:hidden"
    >
      <div className="relative h-18">
        <Link
          href="/"
          onClick={onClose}
          aria-label="Chris Paynaganan, home"
          className="safe-top-4 absolute left-6 flex size-12 items-center justify-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- logo from the design */}
          <img
            src="/icons/notch/logo-white-mobile.svg"
            alt=""
            width={38}
            height={18}
          />
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="safe-top-4 absolute right-4 flex size-12 cursor-pointer items-center justify-center transition-transform duration-150 active:scale-95"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- icon from the design */}
          <img src="/icons/notch/search-20.svg" alt="" width={20} height={20} />
        </button>
      </div>
      <div className="flex flex-col gap-11 px-7 pt-8 pb-16">
        <motion.div {...appear(0)}>
          <label htmlFor="mobile-search" className="sr-only">
            Search the diary
          </label>
          <input
            id="mobile-search"
            autoFocus
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && showResults()}
            placeholder="What are you looking for?"
            className="text-paper caret-paper placeholder:text-notch-hint w-full bg-transparent text-base outline-none"
          />
        </motion.div>

        <motion.div {...appear(1)} className="flex flex-col gap-3.5">
          <span className="text-on-dark-muted text-xs font-medium">
            Search by
          </span>
          <div className="text-on-dark-muted flex gap-9 text-xs">
            <Link
              href="/#results"
              onClick={onDone}
              className="underline underline-offset-2"
            >
              Projects
            </Link>
            <Link
              href="/business"
              onClick={onClose}
              className="underline underline-offset-2"
            >
              Services
            </Link>
            <Link
              href="/gallery"
              onClick={onClose}
              className="underline underline-offset-2"
            >
              Gallery
            </Link>
          </div>
        </motion.div>

        <motion.div {...appear(2)} className="flex flex-col gap-2">
          <span className="text-on-dark-muted text-xs font-medium">
            Suggested
          </span>
          <div className="flex flex-col pr-5">
            {!q && <SuggestionRow label="Live projects" onClick={live} wide />}
            {cats.map((c) => (
              <SuggestionRow
                key={c.id}
                label={SHORT[c.id] ?? c.label}
                onClick={() => pick(c.id)}
                wide
              />
            ))}
          </div>
        </motion.div>

        <motion.div {...appear(3)} className="flex flex-col gap-3">
          <span className="text-on-dark-muted text-xs font-medium">
            {q ? "Matching projects" : "Jump straight to a project"}
          </span>
          {matches.length === 0 && (
            <span className="text-mini text-on-dark-muted">
              No projects match “{query}”.
            </span>
          )}
          <div className="flex flex-col gap-4.5">
            {matches.map((p) => (
              <ProjectLink
                key={p.slug}
                slug={p.slug}
                name={p.name}
                kind={p.kind}
                onDone={onDone}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
