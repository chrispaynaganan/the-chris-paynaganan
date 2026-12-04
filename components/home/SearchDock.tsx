"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProjectStatus } from "@/types/content";
import type { PlatformKind } from "@/lib/categories";

export type SearchProject = { slug: string; name: string; kind: string; category: string; platform: string; status: ProjectStatus; tags: string[]; stamps: string[] };

// Shared by the big search on the home page and the one in the header, so both
// drive the same results: the text, the category and the "Shipped only" switch.
type Dock = {
  projects: SearchProject[];
  docked: boolean;
  setDocked: (v: boolean) => void;
  expanded: boolean;
  setExpanded: (v: boolean) => void;
  query: string;
  setQuery: (v: string) => void;
  cat: string;
  setCat: (v: string) => void;
  /** Shorthand for status === "live" */
  liveOnly: boolean;
  setLiveOnly: (v: boolean) => void;
  /** Platform filter chip (Web / Mobile / Hybrid), or null for all */
  platform: PlatformKind | null;
  setPlatform: (v: PlatformKind | null) => void;
  /** Status filter chip (Not shipped / Handed off / Live), or null for all */
  status: ProjectStatus | null;
  setStatus: (v: ProjectStatus | null) => void;
  /** A niche (stamp id) picked from "Niches I’ve explored", or null. */
  niche: { id: string; label: string } | null;
  setNiche: (v: { id: string; label: string } | null) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  showResults: () => void;
};

const DockContext = createContext<Dock | null>(null);

export function useSearchDock() {
  const ctx = useContext(DockContext);
  if (!ctx) throw new Error("useSearchDock needs <SearchDockProvider>");
  return ctx;
}

export function SearchDockProvider({ projects, children }: { projects: SearchProject[]; children: React.ReactNode }) {
  const [docked, setDocked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [platform, setPlatform] = useState<PlatformKind | null>(null);
  const [status, setStatus] = useState<ProjectStatus | null>(null);
  const liveOnly = status === "live";
  const setLiveOnly = useCallback((v: boolean) => setStatus(v ? "live" : null), []);
  const [niche, setNiche] = useState<{ id: string; label: string } | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  /** Close the header search and bring the results grid into view (going home first if needed). */
  const showResults = useCallback(() => {
    setExpanded(false);
    const grid = document.getElementById("results");
    if (grid) grid.scrollIntoView({ behavior: "smooth", block: "start" });
    else router.push("/#results");
  }, [router]);

  return (
    <DockContext.Provider
      value={{ projects, docked, setDocked, expanded, setExpanded, query, setQuery, cat, setCat, liveOnly, setLiveOnly, platform, setPlatform, status, setStatus, niche, setNiche, inputRef, showResults }}
    >
      {children}
    </DockContext.Provider>
  );
}
