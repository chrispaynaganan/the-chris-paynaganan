"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";

type Step = {
  title: string;
  body: string;
  when?: string;
  you?: string;
  get?: string;
};

const ease = [0.2, 0.8, 0.2, 1] as const;

/**
 * "How a project unfolds" as tabs: a row of numbered steps (swipe it on phones), and the picked
 * step's details underneath. Arrow keys move between steps, like any tab list.
 */
export function ProcessTabs({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const step = steps[active];

  const pick = (i: number) => {
    const next = (i + steps.length) % steps.length;
    setActive(next);
    tabs.current[next]?.focus();
    tabs.current[next]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <div
        role="tablist"
        aria-label="Project steps"
        className="-mx-gutter scroll-px-gutter px-gutter flex snap-x gap-2 overflow-x-auto pb-2"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") pick(active + 1);
          else if (e.key === "ArrowLeft") pick(active - 1);
          else if (e.key === "Home") pick(0);
          else if (e.key === "End") pick(steps.length - 1);
          else return;
          e.preventDefault();
        }}
      >
        {steps.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={on}
              aria-controls={`${id}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(i)}
              className={cn(
                "relative flex shrink-0 cursor-pointer snap-start items-baseline gap-2 rounded-full px-4 py-2.5 text-sm transition-colors duration-200",
                on
                  ? "text-ink"
                  : "text-paper/70 hover:bg-paper/10 hover:text-paper",
              )}
            >
              {on && (
                <motion.span
                  layoutId={`${id}-pill`}
                  className="bg-paper absolute inset-0 rounded-full"
                  transition={{ duration: 0.3, ease }}
                />
              )}
              <span
                className={cn(
                  "relative tabular-nums",
                  on ? "text-ink/50" : "text-paper/40",
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="relative">{s.title}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        className="rounded-panel border-paper/15 border p-6 md:p-10"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease }}
            className="grid gap-6 md:grid-cols-12 md:gap-10"
          >
            <div className="flex flex-col gap-2 md:col-span-5">
              <span className="text-paper/30 text-5xl tabular-nums md:text-7xl">
                {String(active + 1).padStart(2, "0")}
              </span>
              <h3 className="text-2xl md:text-3xl">{step.title}</h3>
              {step.when && (
                <span className="text-paper/55 text-sm">{step.when}</span>
              )}
            </div>
            <div className="flex flex-col gap-6 md:col-span-7">
              <p className="text-paper/85 text-lg">{step.body}</p>
              {(step.you || step.get) && (
                <dl className="border-paper/15 grid gap-4 border-t pt-6 sm:grid-cols-2">
                  {step.you && (
                    <div className="flex flex-col gap-1">
                      <dt className="text-paper/50 text-sm">You do</dt>
                      <dd className="text-paper/85">{step.you}</dd>
                    </div>
                  )}
                  {step.get && (
                    <div className="flex flex-col gap-1">
                      <dt className="text-paper/50 text-sm">You get</dt>
                      <dd className="text-paper/85">{step.get}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => pick(active - 1)}
          disabled={active === 0}
          className="text-paper cursor-pointer text-sm font-medium underline underline-offset-4 disabled:cursor-default disabled:opacity-30"
        >
          ← Previous step
        </button>
        <span className="text-paper/50 text-sm tabular-nums">
          {active + 1} of {steps.length}
        </span>
        <button
          type="button"
          onClick={() => pick(active + 1)}
          disabled={active === steps.length - 1}
          className="text-paper cursor-pointer text-sm font-medium underline underline-offset-4 disabled:cursor-default disabled:opacity-30"
        >
          Next step →
        </button>
      </div>
    </div>
  );
}
