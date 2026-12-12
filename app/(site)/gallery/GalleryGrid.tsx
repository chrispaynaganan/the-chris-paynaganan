"use client";

import { useState } from "react";
import { SegmentedControl } from "glisse";
import { Notice } from "@/components/ui/Notice";
import { WallZoom } from "@/components/project/explorer/WallZoom";
import type { SiteContent } from "@/types/content";

const filters = [
  { id: "all", label: "All" },
  { id: "web", label: "Web" },
  { id: "mobile", label: "Mobile" },
] as const;

/*
 * The mood board: a pinboard where every piece keeps its own shape (CSS columns, so tall
 * mobile screens and wide web pages sit together). A pinned image opens larger; arrows step
 * through what's shown. The filters only appear once both kinds are pinned.
 */
export function GalleryGrid({ items }: { items: SiteContent["gallery"] }) {
  const [f, setF] = useState<(typeof filters)[number]["id"]>("all");
  const [zoom, setZoom] = useState<number | null>(null);
  const shown = items.filter((g) => f === "all" || g.category === f);
  const both = items.some((g) => g.category === "web") && items.some((g) => g.category === "mobile");
  const viewable = shown.filter((g) => g.src) as (SiteContent["gallery"][number] & { src: string })[];

  return (
    <div className="flex flex-col gap-6">
      {both && (
        <SegmentedControl
          aria-label="Filter the gallery"
          className="self-start"
          items={filters.map((x) => ({ value: x.id, label: x.label }))}
          value={f}
          onValueChange={(v) => setF(v as typeof f)}
        />
      )}
      <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
        {shown.map((g, i) => {
          const at = g.src ? viewable.indexOf(g as (typeof viewable)[number]) : -1;
          return (
            <li key={g.title} className="mb-5 flex animate-fade-up break-inside-avoid flex-col gap-2.5" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
              {g.src ? (
                <button
                  type="button"
                  onClick={() => setZoom(at)}
                  aria-label={`Open ${g.title} larger`}
                  className="group rounded-card block cursor-zoom-in overflow-hidden border border-line transition-transform duration-150 ease-out active:scale-98"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- each piece keeps its own size and shape */}
                  <img src={g.src} alt="" loading="lazy" className="h-auto w-full transition-transform duration-500 ease-out group-hover:scale-102" />
                </button>
              ) : (
                <div className="flex aspect-4/3 items-center justify-center rounded-card bg-placeholder text-xs text-muted">Image coming soon</div>
              )}
              <div className="flex justify-between gap-2">
                <span className="font-medium">{g.title}</span>
                <span className="shrink-0 text-sm text-muted">{g.date}</span>
              </div>
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && <Notice tone="info" role="status" className="max-w-xl">Nothing pinned under this category yet.</Notice>}
      {zoom !== null && viewable[zoom] && (
        <WallZoom
          items={viewable.map((g) => ({ src: g.src, label: g.title }))}
          index={zoom}
          onIndex={setZoom}
          onClose={() => setZoom(null)}
          name="Gallery"
          fit="contain"
        />
      )}
    </div>
  );
}
