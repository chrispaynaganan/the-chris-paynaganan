"use client";

import { useEffect, useRef } from "react";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import type { PassportStamp, Project } from "@/types/content";
import { statusInfo } from "@/components/ui/StatusBadge";
import { StampMark } from "@/components/stamps/StampMark";
import { cn } from "@/lib/cn";
import { Shot } from "../Shot";

const toneDot = { ok: "bg-live", warn: "bg-warn-bg", info: "bg-info-bg" } as const;

/*
 * "Details": the project's About This Mac window. It floats over the page without dimming it,
 * can be dragged by its top edge, and closes with its first window button or Escape.
 */
export function AboutWindow({
  project,
  stamps,
  docs,
  onClose,
}: {
  project: Project;
  stamps: PassportStamp[];
  /** Opens the documentation (a link, or the PDF reader) */
  docs: { href?: string; open?: () => void };
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const bounds = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const status = statusInfo[project.status];
  const hero = project.screenshots[0];
  const earned = stamps.filter((s) => s.earned);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const rows: { label: string; value: React.ReactNode }[] = [
    { label: "Role", value: project.roleShort },
    { label: "Timeline", value: project.years },
    { label: "Platform", value: project.platform },
    { label: "Category", value: project.category },
    ...project.stats.map((s) => ({ label: s.value, value: s.label })),
    {
      label: "Status",
      value: (
        <span className="flex items-center gap-2">
          <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", toneDot[status.tone])} />
          {status.label}
        </span>
      ),
    },
  ];

  return (
    <div ref={bounds} className="pointer-events-none fixed inset-0 z-40 flex items-start justify-center px-4 pt-20 menubar:pt-24">
      <motion.section
        role="dialog"
        aria-labelledby="about-title"
        drag
        dragListener={false}
        dragControls={drag}
        dragConstraints={bounds}
        dragElastic={0.06}
        dragMomentum={false}
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduce ? 1 : 0.98, transition: { duration: 0.15 } }}
        transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
        data-theme="dark"
        className="bg-notch text-paper pointer-events-auto flex max-h-full w-full max-w-100 flex-col items-center overflow-y-auto rounded-3xl border border-paper/10 px-8 pt-3 pb-7 shadow-2xl"
      >
        {/* Title bar: grab it to move the window */}
        <div
          onPointerDown={(e) => drag.start(e)}
          className="flex w-full cursor-grab touch-none items-center gap-2 py-1 active:cursor-grabbing"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="group -m-1 flex size-5 cursor-pointer items-center justify-center rounded-full"
          >
            <span className="bg-notch-raised flex size-3.5 items-center justify-center rounded-full transition-colors duration-150 group-hover:bg-on-dark-muted">
              <X aria-hidden strokeWidth={3} className="text-notch size-2 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" />
            </span>
          </button>
          <span aria-hidden className="bg-notch-raised size-3.5 rounded-full" />
          <span aria-hidden className="bg-notch-raised size-3.5 rounded-full" />
        </div>

        {/* A little laptop with a notch, showing the project */}
        <div aria-hidden className="mt-6 flex flex-col items-center">
          <div className="border-notch-raised bg-ink relative h-36 w-56 rounded-t-xl border p-1.5">
            {hero && <Shot shot={hero} className="size-full rounded-sm" sizes="14rem" />}
            <span className="bg-ink absolute top-1.5 left-1/2 h-1.5 w-9 -translate-x-1/2 rounded-b-sm" />
          </div>
          <div className="bg-divider h-2 w-66 rounded-b-lg" />
        </div>

        <h2 id="about-title" className="mt-7 text-center text-4xl font-semibold tracking-tight">
          {project.name}
        </h2>
        <p className="text-notch-hint mt-1 text-center text-sm">
          {project.kind}, {project.year}
        </p>

        <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 gap-y-2 text-sm">
          {rows.map((r) => (
            <div key={r.label} className="contents">
              <dt className="text-right">{r.label}</dt>
              <dd className="text-on-dark-muted">{r.value}</dd>
            </div>
          ))}
        </dl>

        {earned.length > 0 && (
          <ul aria-label="Stamps from this project" className="mt-6 flex flex-wrap justify-center gap-3">
            {earned.map((s) => (
              <li key={s.id} className="flex flex-col items-center gap-1">
                <span className="bg-paper flex size-14 items-center justify-center rounded-2xl p-1">
                  <StampMark stamp={s} decorative />
                </span>
                <span className="text-notch-hint text-xs">{s.label}</span>
              </li>
            ))}
          </ul>
        )}

        {docs.href ? (
          <a
            href={docs.href}
            className="bg-notch-raised mt-6 flex h-9 items-center rounded-xl px-4.5 text-sm transition-transform duration-150 active:scale-97"
          >
            Documentation…
          </a>
        ) : (
          <button
            type="button"
            onClick={docs.open}
            className="bg-notch-raised mt-6 flex h-9 cursor-pointer items-center rounded-xl px-4.5 text-sm transition-transform duration-150 active:scale-97"
          >
            Documentation…
          </button>
        )}

        <p className="text-notch-hint mt-6 text-center text-xs leading-relaxed">
          Designed by Chris Paynaganan
          <br />
          {project.role}
        </p>
      </motion.section>
    </div>
  );
}
