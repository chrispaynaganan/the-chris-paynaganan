"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, LockKeyhole, Share } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Project } from "@/types/content";
import { Shot } from "@/components/project/Shot";

// Loaded the first time someone taps Share, so the page doesn't build a dialog for every card up front
const ShareDialog = dynamic(() => import("@/components/project/ShareDialog").then((m) => m.ShareDialog), { ssr: false });

const SITE = "https://www.chrispaynaganan.com";

const PREVIEW_MS = 1500;

/** How wide a card's photo shows: 2 columns up to 1023px (phones, iPad portrait, iPhone Duo open), 3 from 1024px, 4 on wide screens. */
const CARD_SIZES = "(min-width: 80rem) 22vw, (min-width: 64rem) 30vw, 46vw";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [slide, setSlide] = useState(0);
  const [previewing, setPreviewing] = useState(false);
  const [sharing, setSharing] = useState(false);
  const reduce = useReducedMotion();
  const count = project.screenshots.length;
  // Only the screenshots someone is about to see are on the page: the first one, then the rest
  // once the card is hovered, touched or flipped. Keeps the page light while it loads.
  const [warm, setWarm] = useState(false);
  const go = (d: number) => {
    setWarm(true);
    setSlide((s) => (s + d + count) % count);
  };
  const href = `/projects/${project.slug}`;
  // The project page loads when someone shows interest in the card (hover, touch, keyboard focus)
  // rather than for every card on screen as the homepage opens, which kept the phone busy while loading.
  const router = useRouter();
  const prefetched = useRef(false);
  const prefetch = () => {
    if (prefetched.current) return;
    prefetched.current = true;
    router.prefetch(href);
  };
  const hoverDelay = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Phones have no arrows: a sideways swipe on the photo flips through the screenshots instead
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    setWarm(true);
    prefetch();
    touchX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchX.current;
    const end = e.changedTouches[0]?.clientX;
    touchX.current = null;
    if (start == null || end == null || count < 2) return;
    const dx = end - start;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  // Hover preview: after a short pause on the card, its screenshots cross-fade through on their own
  useEffect(() => {
    if (!previewing || reduce || count < 2) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % count), PREVIEW_MS);
    return () => clearInterval(t);
  }, [previewing, reduce, count]);

  const startPreview = () => {
    setWarm(true);
    prefetch();
    hoverDelay.current = setTimeout(() => setPreviewing(true), 450);
  };
  const stopPreview = () => {
    if (hoverDelay.current) clearTimeout(hoverDelay.current);
    setPreviewing(false);
  };
  useEffect(() => () => {
    if (hoverDelay.current) clearTimeout(hoverDelay.current);
  }, []);

  return (
    <article className="group relative flex flex-col" data-index={index} onMouseEnter={startPreview} onMouseLeave={stopPreview} onFocus={prefetch}>
      <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} className="relative aspect-square overflow-hidden rounded-2xl bg-placeholder md:rounded-3xl xl:rounded-panel">
        {/* Same name as the hero on the project page, so this thumbnail morphs into it */}
        <ViewTransition name={`shot-${project.slug}`} share="morph" default="none">
          <div className="relative h-full overflow-hidden">
            {project.locked && (
              // Under NDA: a heavily blurred, darkened cover (a pre-blurred file, so nothing readable is public)
              <div className="relative flex h-full flex-col items-center justify-center gap-3 overflow-hidden bg-ink-soft transition-transform duration-300 ease-in-out group-hover:scale-103">
                <img
                  src={`/projects/${project.slug}/locked-cover.webp`}
                  alt=""
                  aria-hidden
                  onError={(e) => (e.currentTarget.style.display = "none")}
                  className="absolute inset-0 size-full scale-110 object-cover"
                />
                <span aria-hidden className="absolute inset-0 bg-ink/40" />
                <span className="relative flex size-9 items-center justify-center rounded-full bg-paper text-ink shadow-pill xl:size-11">
                  <LockKeyhole aria-hidden className="size-4 group-hover:animate-wiggle motion-reduce:animate-none xl:size-5" />
                </span>
                <span className="sr-only">Under NDA, password protected</span>
              </div>
            )}
            <div className="relative h-full transition-transform duration-300 ease-in-out group-hover:scale-103">
              {project.screenshots.map((s, i) =>
                i === 0 || warm ? (
                  <Shot
                    key={s.label}
                    shot={s}
                    name={project.name}
                    alt={i % 2 === 1}
                    // the first row on phones is on screen when the page opens; further cards load as they near the screen
                    eager={i === 0 && index < 2}
                    // both cards in the first row on phones; one of them is the largest image on screen
                    highPriority={i === 0 && index < 2}
                    sizes={CARD_SIZES}
                    className={cn("absolute inset-0 transition-opacity duration-700 ease-soft", i === slide ? "opacity-100" : "opacity-0")}
                  />
                ) : null,
              )}
            </div>
          </div>
        </ViewTransition>
        <Link href={href} prefetch={false} transitionTypes={["nav-forward"]} className="absolute inset-0" tabIndex={-1} aria-hidden />
        {/* Share, where a travel site puts its heart: one tap to pass the project on */}
        <button
          type="button"
          onClick={() => setSharing(true)}
          aria-label={`Share ${project.name}`}
          className="group/share absolute top-1 right-1 flex size-11 cursor-pointer items-center justify-center md:top-1.5 md:right-1.5 xl:top-2.5 xl:right-2.5"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-paper shadow-pill transition duration-200 ease-in-out group-hover/share:scale-106 group-active/share:scale-94 md:size-9 xl:size-11">
            <Share aria-hidden className="size-4 xl:size-5" />
          </span>
        </button>
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous screenshot"
              className="absolute top-1/2 left-2 hidden size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-paper shadow-pill transition duration-200 ease-in-out hover:scale-106 md:flex xl:left-2.5 xl:size-11"
            >
              <ChevronLeft aria-hidden className="size-4 xl:size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next screenshot"
              className="absolute top-1/2 right-2 hidden size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-paper shadow-pill transition duration-200 ease-in-out hover:scale-106 md:flex xl:right-2.5 xl:size-11"
            >
              <ChevronRight aria-hidden className="size-4 xl:size-5" />
            </button>
            <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-1 xl:bottom-3.5">
              {project.screenshots.map((s, i) => (
                <span
                  key={s.label}
                  className={cn("h-1.5 rounded-full transition-all duration-200 ease-brand xl:h-2", i === slide ? "w-2.5 bg-ink xl:w-3.5" : "w-1.5 bg-paper/60 xl:w-2")}
                />
              ))}
            </div>
          </>
        )}
      </div>
      {/* Phones: name, then dates under it (two columns leave no room side by side) */}
      <Link href={href} prefetch={false} transitionTypes={["nav-forward"]} className="flex flex-col gap-0.5 px-1 pt-2.5 xl:gap-1 xl:px-2.5 xl:pt-4">
        <span className="flex flex-col gap-0.5 xl:flex-row xl:items-baseline xl:justify-between xl:gap-2">
          <span className="text-base font-medium decoration-transparent underline-offset-4 transition group-hover:underline group-hover:decoration-ink xl:text-lg">{project.name}</span>
          <span className="shrink-0 text-xs text-muted xl:text-sm xl:text-ink">{project.years}</span>
        </span>
        <span className="text-xs text-body xl:text-sm">{project.kind}</span>
        <span className="text-xs text-muted italic xl:text-sm">{project.roleShort}</span>
      </Link>
      {sharing && (
        <ShareDialog
          open
          onClose={() => setSharing(false)}
          url={`${SITE}/projects/${project.slug}`}
          title={project.name}
          subtitle={`${project.kind} · ${project.years}`}
        />
      )}
    </article>
  );
}
