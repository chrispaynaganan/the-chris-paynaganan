"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, LockKeyhole, Share } from "lucide-react";
import type { PassportStamp, Project, Screenshot } from "@/types/content";
import { statusInfo } from "@/components/ui/StatusBadge";
import { LiveDot } from "@/components/ui/LiveDot";
import { PdfReader } from "@/components/reader/PdfReader";
import { isPdf } from "@/lib/resource";
import { cn } from "@/lib/cn";
import { Shot } from "../Shot";
import { PhotoTour } from "../PhotoTour";
import { ShareDialog } from "../ShareDialog";
import { LockGate } from "../LockGate";
import { AboutWindow } from "./AboutWindow";
import { WallZoom } from "./WallZoom";
import { TouchWall } from "./TouchWall";
import DriftWall, { type DriftWallItem } from "@/components/reactbits/DriftWall";
import { darkStages, projectLogos, projectWalls } from "@/content/walls";
import { MenuBarMenu, menuTitleClass, touchTitleClass, touchTitleDarkClass, type MenuEntry } from "./MenuBarMenu";

/*
 * The project page (Figma "Project detail page variations", D, Dec 2026).
 * Wherever the notch shows (menubar, 1280px+): a Mac-style menu bar runs along the top on both sides of the
 * notch, on project pages only. Left: back, the project's name (1470px+) and its menus (Story, Screens and
 * Docs drop down; Details opens an About This Mac window). Right: status items. The menus swap
 * what the page shows, so a project fits on one screen instead of a long scroll.
 * Tablets and phones follow their own Figma frames: back, name and visit beside the navbar
 * (fixed in the phone's top corners), then a row of the same menus at 48px.
 * Content swaps use the notch's own blur swap, so the whole header speaks one motion language.
 */

type View = "story" | "screens" | "words";
type Menu = "story" | "screens" | "docs" | null;
type Neighbour = { slug: string; name: string };

const blurSwap = {
  initial: { opacity: 0, filter: "blur(6px)", scale: 0.98 },
  animate: { opacity: 1, filter: "blur(0px)", scale: 1 },
  exit: { opacity: 0, filter: "blur(6px)", scale: 0.98 },
};
const swapTransition = { duration: 0.25, ease: [0.2, 0.8, 0.2, 1] } as const;
const toneDot = { ok: "bg-ok", warn: "bg-warn", info: "bg-info" } as const;
const circle =
  "flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 active:scale-95";

/** An icon from the Figma file, at its own size */
function Icon({ src, w, h, className }: { src: string; w: number; h: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- icons from the design, at their own size
  return <img src={src} alt="" aria-hidden width={w} height={h} className={className} />;
}

// The stage's chapter wheel: blurred and fading the further a chapter is from the one you're on,
// sharp on hover or keyboard focus
const wheelItem =
  "cursor-pointer text-3xl leading-tight font-medium tracking-tight blur-xs transition duration-200 hover:blur-none focus-visible:blur-none";
// Dark stage (projects with dark screens) or white, the rest
const stageTheme = {
  dark: {
    stage: "bg-stage text-paper",
    body: "text-stage-muted",
    wheel: "hover:text-paper focus-visible:text-paper",
    tone: ["text-paper/60", "text-paper/30", "text-paper/15"],
    on: "bg-paper/85",
    off: "bg-paper/35",
    overlay: "#232323",
    tile: "#393939",
  },
  light: {
    stage: "bg-paper text-ink",
    body: "text-muted",
    wheel: "hover:text-ink focus-visible:text-ink",
    tone: ["text-ink/45", "text-ink/25", "text-ink/12"],
    on: "bg-ink/80",
    off: "bg-ink/25",
    overlay: "rgb(255 255 255 / 0.4)",
    tile: "var(--color-placeholder)",
  },
};

const pill =
  "flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm transition-transform duration-150 active:scale-97";

export function ProjectExplorer({
  project,
  stamps,
  prev,
  next,
  url,
  locked,
}: {
  project: Project;
  stamps: PassportStamp[];
  prev: Neighbour;
  next: Neighbour;
  url: string;
  locked: boolean;
}) {
  const reduce = useReducedMotion();
  const [view, setView] = useState<View>("story");
  const [chapter, setChapter] = useState(0);
  const [shot, setShot] = useState(0);
  const [menu, setMenu] = useState<Menu>(null);
  const [about, setAbout] = useState(false);
  const [share, setShare] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const [reader, setReader] = useState<{ src: string; title: string } | null>(null);
  const detailsBarRef = useRef<HTMLButtonElement>(null);
  const detailsTouchRef = useRef<HTMLButtonElement>(null);

  const status = statusInfo[project.status];
  const subtitle = `${project.kind} · ${project.years}`;
  const entries = project.entries;
  const words = project.testimonials ?? [];
  const shots: Screenshot[] = project.screenshots.length ? project.screenshots : [{ label: "Screenshot" }];
  const swap = reduce ? { duration: 0 } : swapTransition;

  const goChapter = useCallback(
    (i: number) => {
      setChapter((i + entries.length) % entries.length);
      setView("story");
    },
    [entries.length],
  );
  const theme = stageTheme[darkStages.has(project.slug) ? "dark" : "light"];
  // Tablets and phones: the Story view of a project with black screens is dark too
  const touchDark = darkStages.has(project.slug) && view === "story" && !locked;
  const touchTheme = touchDark ? stageTheme.dark : stageTheme.light;

  // The stage moves to the next chapter every 8 seconds (the rail's fill is the timer). It holds
  // while you read (pointer over the text, or keyboard focus there), while anything is open on top,
  // and when you pause it; with reduced motion it doesn't move on by itself at all.
  const [held, setHeld] = useState(false);
  const [reading, setReading] = useState(false);
  const autoplay = !reduce && entries.length > 1;
  const paused = held || reading || !!menu || about || share || zoom !== null || !!reader;
  const pick = (i: number) => {
    setInstant(false);
    goChapter(i);
  };
  const feature = (i: number) => {
    setShot(i);
    setView("screens");
  };
  const closeAbout = useCallback(() => {
    setAbout(false);
    const bar = detailsBarRef.current;
    (bar && bar.offsetParent !== null ? bar : detailsTouchRef.current)?.focus({ preventScroll: true });
  }, []);

  // A click anywhere outside the bar closes an open menu
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element | null)?.closest("[data-project-menus]")) setMenu(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  // The number keys jump between chapters, as the Story menu shows. No animation: keyboard
  // actions should feel instant (Emil), so the swap is skipped for them.
  const [instant, setInstant] = useState(false);
  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || zoom !== null) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable=true], dialog")) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > entries.length) return;
      setInstant(true);
      goChapter(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [entries.length, goChapter, locked, zoom]);
  const chapterSwap = instant ? { duration: 0 } : swap;

  // Docs: a PDF opens in the reader, anything else goes to the project's documentation page
  const docEntry = (label: string, src: string | undefined, page: string): MenuEntry =>
    isPdf(src)
      ? { kind: "action", label, onSelect: () => setReader({ src: src!, title: `${project.name} · ${label}` }) }
      : { kind: "link", label, href: `/projects/${project.slug}/${page}` };

  const storyEntries: MenuEntry[] = [
    ...entries.map<MenuEntry>((e, i) => ({
      kind: "radio",
      label: e.label,
      checked: view === "story" && i === chapter,
      shortcut: i < 9 ? String(i + 1) : undefined,
      onSelect: () => {
        setInstant(false);
        goChapter(i);
      },
    })),
    ...(words.length
      ? ([
          { kind: "separator", id: "words" },
          { kind: "radio", label: "Kind words", checked: view === "words", onSelect: () => setView("words") },
        ] as MenuEntry[])
      : []),
  ];
  const screenEntries: MenuEntry[] = shots.map((s, i) => ({
    kind: "radio",
    label: s.label,
    checked: view === "screens" && i === shot,
    onSelect: () => feature(i),
  }));
  const docsEntries: MenuEntry[] = [
    docEntry("Documentation", project.docsUrl, "documentation"),
    docEntry("Design system", project.designSystemUrl, "design-system"),
  ];

  // The one action that matters most for this project
  const primary = project.liveUrl
    ? { label: "Visit site", short: "Visit site", href: project.liveUrl }
    : project.previewUrl || project.previewMobileUrl
      ? { label: "Try the preview", short: "Preview", href: (project.previewUrl ?? project.previewMobileUrl)! }
      : null;

  const menuProps = (name: Exclude<Menu, null>) => ({
    open: menu === name,
    onToggle: () => setMenu(menu === name ? null : name),
    onPointAt: () => menu && menu !== name && setMenu(name),
    onClose: () => setMenu(null),
  });

  const entry = entries[chapter];
  // The Story view's drifting wall: pages and close-ups captured from the live site (content/walls.ts),
  // or the screenshots. The wall shows small copies; the zoom shows the full picture.
  const wallFull = projectWalls[project.slug] ?? project.screenshots.filter((s) => s.src).map((s) => ({ src: s.src!, label: s.label }));
  // Small copies through Next's image optimiser; NDA pictures (/nda/…) go straight to their route,
  // which checks the visitor's unlock cookie (the optimiser fetches without it, so they'd fail)
  const wall: DriftWallItem[] = wallFull.map((w) => ({
    image: w.src.startsWith("/nda/") ? w.src : `/_next/image?url=${encodeURIComponent(w.src)}&w=640&q=75`,
    title: w.label,
  }));
  const others = shots.map((s, i) => ({ s, i })).filter(({ i }) => i !== shot).slice(0, 4);
  // The bento on wide screens: up to two small tiles in the right column, the rest along the
  // bottom row, and the "see it for real" tile filling whatever the bottom row has left
  const threeRows = others.length >= 2;
  const slots = [
    "menubar:col-start-5 menubar:row-start-1",
    "menubar:col-start-5 menubar:row-start-2",
    "menubar:col-start-1 menubar:row-start-3",
    "menubar:col-start-3 menubar:row-start-3",
  ];
  const infoSlot = [
    "menubar:col-span-2 menubar:col-start-5 menubar:row-span-2 menubar:row-start-1",
    "menubar:col-span-2 menubar:col-start-5 menubar:row-start-2",
    "menubar:col-span-6 menubar:col-start-1 menubar:row-start-3",
    "menubar:col-span-4 menubar:col-start-3 menubar:row-start-3",
    "menubar:col-span-2 menubar:col-start-5 menubar:row-start-3",
  ][others.length];

  // The four menu titles, in the desktop bar ("bar") or the tablet and phone row ("touch")
  const menus = (kind: "bar" | "touch") => {
    const titleClassName = kind === "bar" ? menuTitleClass : touchDark ? touchTitleDarkClass : touchTitleClass;
    const current = !menu && !about;
    return (
      <>
        <MenuBarMenu portal={kind === "bar"} id={`menu-story-${kind}`} title="Story" titleClassName={titleClassName} current={current && view !== "screens"} entries={storyEntries} {...menuProps("story")} />
        <MenuBarMenu portal={kind === "bar"} id={`menu-screens-${kind}`} title="Screens" titleClassName={titleClassName} current={current && view === "screens"} entries={screenEntries} {...menuProps("screens")} />
        <MenuBarMenu portal={kind === "bar"} id={`menu-docs-${kind}`} title="Docs" titleClassName={titleClassName} alignEnd={kind === "touch"} entries={docsEntries} {...menuProps("docs")} />
        <button
          ref={kind === "bar" ? detailsBarRef : detailsTouchRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={about}
          onPointerEnter={() => menu && setMenu(null)}
          onClick={() => {
            setMenu(null);
            setAbout((a) => !a);
          }}
          className={cn(titleClassName, "active:scale-97")}
        >
          Details
        </button>
      </>
    );
  };

  // The right of the desktop bar, drawn twice (see the bar below): "ink" holds the words and icons
  // that invert, "colour" the dot and the visit button. Each leaves the other's parts invisible,
  // so both lay out the same.
  const barRight = (layer: "ink" | "colour") => {
    const ink = layer === "ink";
    return (
      <div className="text-caption flex items-center gap-0.5">
        <span className={cn("flex items-center gap-2 px-1.5 whitespace-nowrap", !ink && "text-transparent")}>
          {locked ? (
            <>
              <LockKeyhole aria-hidden className={cn("size-3.5", !ink && "invisible")} />
              Under NDA
            </>
          ) : (
            <>
              <span className={cn("flex", ink && "invisible")}>
                {project.status === "live" ? <LiveDot className="size-1.5" /> : <span aria-hidden className={cn("size-1.5 rounded-full", toneDot[status.tone])} />}
              </span>
              <span aria-hidden={!ink || undefined}>{status.label}</span>
            </>
          )}
        </span>
        {/* The dates live in Details here: the bar has no room for them beside the notch */}
        {ink ? (
          <>
            <button type="button" onClick={() => setShare(true)} aria-label={`Share ${project.name}`} className={cn(menuTitleClass, "px-2 active:scale-97")}>
              <Share aria-hidden strokeWidth={1.75} className="size-4" />
            </button>
            <Link href={`/projects/${prev.slug}`} transitionTypes={["nav-back"]} aria-label={`Previous project: ${prev.name}`} className={cn(menuTitleClass, "px-1.5 active:scale-97")}>
              <ChevronLeft aria-hidden strokeWidth={1.75} className="size-4" />
            </Link>
            <Link href={`/projects/${next.slug}`} transitionTypes={["nav-forward"]} aria-label={`Next project: ${next.name}`} className={cn(menuTitleClass, "px-1.5 active:scale-97")}>
              <ChevronRight aria-hidden strokeWidth={1.75} className="size-4" />
            </Link>
          </>
        ) : (
          // Spacers the size of share, previous and next
          <span aria-hidden className="flex gap-0.5">
            <span className="w-8" />
            <span className="w-7" />
            <span className="w-7" />
          </span>
        )}
        {primary &&
          !locked &&
          (ink ? (
            <span aria-hidden className="invisible ml-0.5 flex h-7 items-center gap-1.5 px-3 whitespace-nowrap">
              {primary.short}
              <ArrowUpRight strokeWidth={1.75} className="size-3.5" />
            </span>
          ) : (
            <a
              href={primary.href}
              target="_blank"
              rel="noopener"
              className="bg-notch text-paper hover:bg-ink-soft pointer-events-auto ml-0.5 flex h-7 items-center gap-1.5 rounded-full px-3 whitespace-nowrap transition duration-150 active:scale-97"
            >
              {primary.short}
              <ArrowUpRight aria-hidden strokeWidth={1.75} className="size-3.5" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
      </div>
    );
  };

  // Tablets and phones: round 48px buttons with the Figma icons
  const statusDot = locked ? (
    <>
      <LockKeyhole aria-hidden className="size-3.5" />
      <span className="sr-only">Under NDA</span>
    </>
  ) : (
    <>
      {project.status === "live" ? <Icon src="/icons/project/live-dot.svg" w={8} h={8} /> : <span aria-hidden className={cn("size-2 shrink-0 rounded-full", toneDot[status.tone])} />}
      <span className="sr-only">{status.label}</span>
    </>
  );
  const shareButton = (
    <button type="button" onClick={() => setShare(true)} aria-label={`Share ${project.name}`} className={cn(circle, "border-notch bg-paper border")}>
      <Icon src="/icons/project/arrow-up.svg" w={17.7656} h={22.1367} />
    </button>
  );
  const visitButton =
    primary && !locked ? (
      <a href={primary.href} target="_blank" rel="noopener" aria-label={`${primary.label} (opens in a new tab)`} className={cn(circle, "bg-notch hover:bg-ink-soft", touchDark && "ring-paper/30 ring-1")}>
        <Icon src="/icons/project/arrow-up-right-white.svg" w={17.3086} h={17.2968} />
      </a>
    ) : null;

  return (
    <>
      {/* ===== Desktop: the menu bar on both sides of the notch =====
           No bar of its own: the page blurs under it (the header's gradual blur, as on every page),
           and its words and icons invert against what's behind them (mix-blend-difference on white
           text), so they read over white and over dark screenshots alike. The status dot and the
           visit button keep their colours, so they're drawn in a second, ordinary layer laid out
           exactly like the first. Menus open on the page itself (see MenuBarMenu's portal). */}
      <div data-project-menus className="text-paper menubar:flex fixed inset-x-0 top-0 z-29 hidden h-12 items-center justify-between gap-4 px-4 mix-blend-difference">
        <nav aria-label={`${project.name} menu`} className="flex min-w-0 items-center gap-0.5">
          <Link href="/" transitionTypes={["nav-back"]} aria-label="All projects" className={cn(menuTitleClass, "px-2 active:scale-97")}>
            <ChevronLeft aria-hidden strokeWidth={1.75} className="size-4" />
          </Link>
          <span title={project.name} className="text-caption wide:block hidden max-w-24 truncate pr-2.5 pl-0.5 font-semibold 2xl:max-w-32">
            {project.name}
          </span>
          {!locked && menus("bar")}
        </nav>
        {barRight("ink")}
      </div>
      <div className="menubar:flex pointer-events-none fixed inset-x-0 top-0 z-29 hidden h-12 items-center justify-end px-4">{barRight("colour")}</div>

      {/* ===== Phones (Figma "Portfolio", iPhone frame): back, name, status and dates, share and
           visit, fixed where the logo and search sit on other pages.
           The name and dates sit over the page as it scrolls, so they're drawn twice: once
           invisibly in the layer that holds the buttons and the coloured dot (what screen readers
           and taps use), and once in white in a layer of their own that inverts against whatever
           is behind it (mix-blend-difference): black over white, white over dark screenshots.
           The two layers share one layout, so the dot always lands right after the name. ===== */}
      <div className="short:absolute fixed inset-x-0 top-0 z-30 md:hidden">
        <div className="safe-top-4 absolute inset-x-4 flex items-center gap-4">
          <Link href="/" transitionTypes={["nav-back"]} aria-label="All projects" className={cn(circle, "border-notch bg-paper border")}>
            <Icon src="/icons/project/chevron-left.svg" w={11.4609} h={20.3438} />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-1 text-transparent">
            <span className="flex items-center gap-2">
              <span className="truncate font-medium">{project.name}</span>
              {statusDot}
            </span>
            <span className="text-xs">{project.years}</span>
          </div>
          <div className="flex items-center gap-3">
            {shareButton}
            {visitButton}
          </div>
        </div>
      </div>
      <div aria-hidden className="short:absolute text-paper pointer-events-none fixed inset-x-0 top-0 z-30 mix-blend-difference md:hidden">
        <div className="safe-top-4 absolute inset-x-4 flex items-center gap-4">
          <span className="size-12 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex items-center gap-2">
              <span className="truncate font-medium">{project.name}</span>
              <span className="size-2 shrink-0" />
            </span>
            <span className="text-on-dark-muted text-xs">{project.years}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="size-12 shrink-0" />
            {visitButton && <span className="size-12 shrink-0" />}
          </div>
        </div>
      </div>

      {/* ===== Tablets (Figma "Portfolio", iPad frame): back and name, and visit, on the navbar's row.
           Fixed beside the two pills from 1024px; under them on narrower tablets, where there's no room.
           Back and name invert against what's behind them, like the phone's name above. ===== */}
      <div className="lg:contents menubar:hidden hidden items-center justify-between gap-4 md:flex">
        <div className="lg:left-gutter text-paper relative z-20 flex min-w-0 items-center gap-5 mix-blend-difference lg:fixed lg:top-8.5 lg:z-30">
          <Link href="/" transitionTypes={["nav-back"]} aria-label="All projects" className={cn(circle, "-ml-4.5")}>
            <Icon src="/icons/project/chevron-left.svg" w={11.4609} h={20.3438} className="invert" />
          </Link>
          {/* Stops short of the pills: they start 329px left of the middle */}
          <span title={project.name} className="truncate text-base font-medium lg:max-w-[calc(50vw-27rem)]">
            {project.name}
          </span>
        </div>
        {visitButton && <div className="lg:right-gutter relative z-20 lg:fixed lg:top-8.5 lg:z-30">{visitButton}</div>}
      </div>

      {/* ===== Tablets and phones: the menus, and on tablets the status, dates and share ===== */}
      <div data-project-menus className={cn("menubar:hidden relative z-20 -mx-2 flex items-center justify-between gap-4 pt-2 md:mx-0", touchDark && "text-paper")}>
        <nav aria-label={`${project.name} menu`} className="flex min-w-0 items-center gap-2">
          {!locked && menus("touch")}
        </nav>
        <div className="hidden items-center gap-5 md:flex">
          <div className="flex items-center">
            <span className="flex h-12 items-center gap-1.5 px-4 text-sm font-medium whitespace-nowrap">
              {locked ? (
                <>
                  <LockKeyhole aria-hidden className="size-3.5" />
                  Under NDA
                </>
              ) : (
                <>
                  {project.status === "live" ? <Icon src="/icons/project/live-dot-9.svg" w={9} h={9} /> : <span aria-hidden className={cn("size-2 rounded-full", toneDot[status.tone])} />}
                  {status.label}
                </>
              )}
            </span>
            <span className={cn("flex h-12 items-center px-4 text-sm font-medium whitespace-nowrap", touchDark ? "text-on-dark-muted" : "text-host-text")}>{project.years}</span>
          </div>
          {shareButton}
        </div>
      </div>

      {/* ===== What the menus show ===== */}
      <div className="menubar:min-h-[calc(100svh-3.75rem)] menubar:justify-center flex flex-col pt-8 pb-4">
        {locked ? (
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
            <h1 className="text-section text-center font-medium">
              {project.name}: {project.kind}
            </h1>
            <LockGate slug={project.slug} name={project.name} />
          </div>
        ) : (
          <AnimatePresence mode="popLayout" initial={false}>
            {view === "story" && entry && (
              <motion.section
                key="story"
                aria-labelledby="chapter-title"
                {...blurSwap}
                transition={swap}
              >
                {/* Tablets and phones: the wall runs from the top of the page (under the navbar's
                    gradual blur) down behind everything; the menus and the chapter sit on top of it,
                    so some pictures pass under the text. The chapters read across, the current one
                    first and the next ones fading and blurred to the right. */}
                <div className={cn("menubar:hidden relative flex min-h-170 flex-col md:min-h-220", touchDark && "text-paper")}>
                  <TouchWall dark={touchDark}>
                    <DriftWall
                      items={wall}
                      onSelect={setZoom}
                      label={`${project.name}: pages and close-ups. Choose one to see it larger.`}
                      columns={6}
                      tileWidth={190}
                      tileHeight={127}
                      gap={14}
                      radius={14}
                      tilt={10}
                      turn={-12}
                      roll={-3}
                      depth={60}
                      lift={40}
                      fade={0.35}
                      dim={0.9}
                      parallax={0}
                      overlayColor={touchDark ? "#232323" : "#ffffff"}
                      tileBackground={touchDark ? "#393939" : "var(--color-placeholder)"}
                    />
                  </TouchWall>
                  <h1 className="sr-only">
                    {project.name} · {project.kind}
                  </h1>
                  <div
                    // Sits lower than the menus, so the pictures at the top can be seen first
                    className="pointer-events-none relative z-10 mt-48 flex flex-col md:mt-80"
                    onPointerEnter={() => setReading(true)}
                    onPointerLeave={() => setReading(false)}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div key={chapter} {...blurSwap} transition={chapterSwap} className="flex flex-col gap-5">
                        <div className="fade-right flex items-baseline gap-6 overflow-hidden whitespace-nowrap md:gap-10">
                          <h2 id="chapter-title" className="shrink-0 text-4xl font-medium tracking-tight md:text-5xl">
                            {entry.label}
                          </h2>
                          {entries.slice(chapter + 1, chapter + 4).map((e, n) => (
                            <button
                              key={e.label}
                              type="button"
                              onClick={() => pick(chapter + 1 + n)}
                              className={cn(wheelItem, touchTheme.wheel, touchTheme.tone[n], "pointer-events-auto shrink-0 text-2xl md:text-3xl")}
                            >
                              {e.label}
                            </button>
                          ))}
                        </div>
                        {/* Where you are, across: the current pill fills over 8 seconds (tap to pause) */}
                        <button
                          type="button"
                          onClick={() => setHeld((h) => !h)}
                          aria-pressed={held}
                          aria-label={held ? "Play the chapters" : "Pause the chapters"}
                          className="pointer-events-auto -my-3 flex cursor-pointer items-center self-start py-3"
                        >
                          <span className="flex h-1.25 gap-1.25">
                            {entries.map((e, i) =>
                              i === chapter ? (
                                <span key={e.label} className={cn("relative w-5.5 overflow-hidden rounded-full", touchTheme.off)}>
                                  <span
                                    className={cn("absolute inset-0 rounded-full", touchTheme.on, autoplay && "chapter-fill-x")}
                                    style={autoplay ? { animationPlayState: paused ? "paused" : "running" } : undefined}
                                    onAnimationEnd={() => pick(chapter + 1)}
                                  />
                                </span>
                              ) : (
                                <span key={e.label} className={cn("w-1.25 rounded-full", touchTheme.off)} />
                              ),
                            )}
                          </span>
                        </button>
                        <p className={cn("text-lg leading-relaxed md:text-xl", touchDark ? "text-on-dark-muted" : "text-body")}>{entry.body}</p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Desktop (Figma "Portfolio", MacBook frame): a stage the height of the window (dark
                    for projects with dark screens, white for the rest),
                    edge to edge. The project's logo, the chapter and its text on the left, a rail
                    marking where you are, the chapters before and after it fading and blurred; the
                    wall drifts off the right edge, sharp in the middle and out of focus at the edges. */}
                <div data-stage={darkStages.has(project.slug) ? "dark" : "light"} className={cn("menubar:block relative left-1/2 -mt-27 hidden h-svh min-h-180 w-screen -translate-x-1/2 overflow-hidden", theme.stage)}>
                  <div className="wall-edge absolute top-1/5 bottom-1/12 left-[44%] -right-2/7">
                    <DriftWall
                      items={wall}
                      onSelect={setZoom}
                      label={`${project.name}: pages and close-ups. Choose one to see it larger.`}
                      columns={5}
                      tileWidth={270}
                      tileHeight={180}
                      gap={20}
                      radius={16}
                      tilt={10}
                      turn={-12}
                      roll={-3}
                      depth={80}
                      lift={48}
                      fade={0.5}
                      dim={0.95}
                      overlayColor={theme.overlay}
                      tileBackground={theme.tile}
                    />
                    {/* Depth of field: everything away from the middle goes soft */}
                    <div aria-hidden className="wall-depth pointer-events-none absolute inset-0" />
                  </div>

                  <div
                    className="absolute inset-y-0 left-20 w-108"
                    // Reading (pointer over the text) or using the keyboard here holds the chapter
                    onPointerEnter={() => setReading(true)}
                    onPointerLeave={() => setReading(false)}
                    onFocus={() => setReading(true)}
                    onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setReading(false)}
                  >
                    {projectLogos[project.slug] && (
                      // eslint-disable-next-line @next/next/no-img-element -- a small logo at its own size
                      <img src={projectLogos[project.slug]} alt={project.name} className="absolute top-36 left-0 max-h-13.5 w-auto max-w-60 object-contain object-left" />
                    )}
                    <h1 className="sr-only">
                      {project.name} · {project.kind}
                    </h1>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div key={chapter} {...blurSwap} transition={chapterSwap} className="absolute inset-x-0 top-[54%]">
                        {/* The chapters before this one, nearest first, fading upward */}
                        <ul className="absolute bottom-full left-0 mb-8 flex flex-col-reverse gap-4">
                          {entries
                            .map((e, i) => ({ e, i }))
                            .slice(Math.max(0, chapter - 3), chapter)
                            .reverse()
                            .map(({ e, i }, n) => (
                              <li key={e.label}>
                                <button type="button" onClick={() => pick(i)} className={cn(wheelItem, theme.wheel, theme.tone[n])}>
                                  {e.label}
                                </button>
                              </li>
                            ))}
                        </ul>
                        <h2 id="stage-chapter-title" className="text-5xl font-medium tracking-tight">
                          {entry.label}
                        </h2>
                        <div className="relative mt-6">
                          {/* Where you are among the chapters. The current one fills over 8 seconds, then
                              the next chapter comes up; the fill is the timer (CSS animation), so it pauses
                              with it. Click the rail to pause or play. */}
                          <button
                            type="button"
                            onClick={() => setHeld((h) => !h)}
                            aria-pressed={held}
                            aria-label={held ? "Play the chapters" : "Pause the chapters"}
                            className="absolute -top-1 -left-7 flex w-5 cursor-pointer justify-center py-1.5"
                          >
                            <span className="flex w-1.25 flex-col gap-1.25">
                              {entries.map((e, i) =>
                                i === chapter ? (
                                  <span key={e.label} className={cn("relative h-5.5 overflow-hidden rounded-full", theme.off)}>
                                    <span
                                      key={`fill-${chapter}`}
                                      className={cn("absolute inset-0 rounded-full", theme.on, autoplay && "chapter-fill")}
                                      style={autoplay ? { animationPlayState: paused ? "paused" : "running" } : undefined}
                                      onAnimationEnd={() => pick(chapter + 1)}
                                    />
                                  </span>
                                ) : (
                                  <span key={e.label} className={cn("h-1.25 rounded-full transition-colors duration-300", theme.off)} />
                                ),
                              )}
                            </span>
                          </button>
                          <p className={cn("text-base tracking-tight", theme.body)}>{entry.body}</p>
                        </div>
                        {/* The chapters after it */}
                        <ul className="mt-14 flex flex-col gap-4">
                          {entries.slice(chapter + 1, chapter + 4).map((e, n) => (
                            <li key={e.label}>
                              <button type="button" onClick={() => pick(chapter + 1 + n)} className={cn(wheelItem, theme.wheel, theme.tone[n])}>
                                {e.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </motion.section>
            )}

            {view === "screens" && (
              <motion.section key="screens" aria-labelledby="screens-title" {...blurSwap} transition={swap} className="flex flex-col gap-4">
                <div className="flex items-baseline gap-3">
                  <h1 id="screens-title" className="text-3xl font-medium">
                    Screens
                  </h1>
                  <span className="text-muted text-sm">
                    {project.screenshots.length} from {project.name}
                  </span>
                </div>
                {/* A bento: the chosen screen takes the big tile, a click on any other swaps it in */}
                <div className={cn("menubar:grid-cols-6 grid grid-cols-2 gap-3", threeRows ? "menubar:aspect-2/1 menubar:grid-rows-3" : "menubar:aspect-3/1 menubar:grid-rows-2")}>
                  <div className="rounded-panel bg-placeholder menubar:col-span-4 menubar:row-span-2 menubar:aspect-auto relative col-span-2 aspect-video overflow-hidden">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div key={shot} {...blurSwap} transition={swap} className="absolute inset-0">
                        <Shot shot={shots[shot]} name={project.name} eager className="size-full" sizes="(min-width: 1440px) 66vw, 100vw" />
                      </motion.div>
                    </AnimatePresence>
                    <span className="bg-paper/90 text-caption absolute bottom-4 left-4 flex h-8 items-center rounded-full px-3.5 backdrop-blur-xl">
                      {shots[shot].label}
                    </span>
                    {project.screenshots.length > 1 && <PhotoTour name={project.name} shots={project.screenshots} />}
                  </div>
                  {others.map(({ s, i }, n) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => feature(i)}
                      aria-label={`Show ${s.label} large`}
                      className={cn(
                        "group rounded-card bg-placeholder menubar:col-span-2 menubar:aspect-auto relative aspect-video cursor-pointer overflow-hidden transition-transform duration-200 active:scale-98",
                        slots[n],
                      )}
                    >
                      <Shot shot={s} eager className="size-full transition-transform duration-500 ease-soft group-hover:scale-103" sizes="(min-width: 1440px) 30vw, 50vw" />
                      <span className="bg-paper/90 absolute bottom-3 left-3 flex h-7 items-center rounded-full px-3 text-xs backdrop-blur-xl">{s.label}</span>
                    </button>
                  ))}
                  <div className={cn("rounded-card bg-notch text-paper col-span-2 flex flex-col justify-between gap-5 p-6", infoSlot)}>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-on-dark-muted text-caption flex items-center gap-2">
                        {project.status === "live" ? <LiveDot className="size-1.5" /> : <span aria-hidden className={cn("size-1.5 rounded-full", toneDot[status.tone])} />}
                        {status.label} · {project.years}
                      </span>
                      <span className="text-2xl font-medium">{project.liveUrl ? "See it for real" : primary ? "Try the preview" : "Read how it was built"}</span>
                      <span className="text-on-dark-muted text-sm">{status.note}</span>
                    </div>
                    {primary ? (
                      <a href={primary.href} target="_blank" rel="noopener" className={cn(pill, "bg-paper text-ink self-start font-medium")}>
                        {primary.label}
                        <ArrowUpRight aria-hidden strokeWidth={1.75} className="size-4" />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <button type="button" onClick={() => setAbout(true)} className={cn(pill, "bg-paper text-ink self-start font-medium")}>
                        See the details
                      </button>
                    )}
                  </div>
                </div>
              </motion.section>
            )}

            {view === "words" && (
              <motion.section key="words" aria-labelledby="words-title" {...blurSwap} transition={swap} className="mx-auto flex w-full max-w-3xl flex-col gap-5">
                <h1 id="words-title" className="text-3xl font-medium">
                  Kind words
                </h1>
                <ul className="flex flex-col gap-4">
                  {words.map((t, n) => (
                    <li key={`${t.name}-${n}`}>
                      <figure className="rounded-card border-line-strong flex flex-col gap-5 border p-6">
                        <blockquote className="text-lg">“{t.quote.trim()}”</blockquote>
                        {(t.name || t.role) && (
                          <figcaption className="flex flex-col">
                            {t.name && <span className="font-medium">{t.name}</span>}
                            {t.role && <span className="text-muted text-sm">{t.role}</span>}
                          </figcaption>
                        )}
                      </figure>
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}
          </AnimatePresence>
        )}
      </div>

      <AnimatePresence>
        {about && (
          <AboutWindow
            key="about"
            project={project}
            stamps={stamps}
            onClose={closeAbout}
            docs={
              isPdf(project.docsUrl)
                ? { open: () => setReader({ src: project.docsUrl!, title: `${project.name} · Documentation` }) }
                : { href: `/projects/${project.slug}/documentation` }
            }
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {zoom !== null && wallFull[zoom] && (
          <WallZoom key="zoom" items={wallFull} index={zoom} onIndex={setZoom} onClose={() => setZoom(null)} name={project.name} />
        )}
      </AnimatePresence>

      <ShareDialog open={share} onClose={() => setShare(false)} url={url} title={project.name} subtitle={subtitle} />
      {reader && <PdfReader open onClose={() => setReader(null)} src={reader.src} title={reader.title} />}
    </>
  );
}
