"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { Sheet } from "@/components/ui/Sheet";

/** "What happens on the call": inline from tablets up, a button that opens a pop-up on phones. */
export function CallAgenda({
  agenda,
  outcome,
  calendlyUrl,
}: {
  agenda: { title: string; minutes: string }[];
  outcome: string;
  calendlyUrl: string;
}) {
  const [open, setOpen] = useState(false);
  const body = (
    <>
      <ol className="flex flex-col gap-3">
        {agenda.map((a, i) => (
          <li key={a.title} className="flex items-baseline gap-3 text-sm">
            <span className="text-paper/40">{i + 1}</span>
            <span className="text-paper/85 flex-1">{a.title}</span>
            <span className="text-paper/50 shrink-0">{a.minutes}</span>
          </li>
        ))}
      </ol>
      <p className="text-paper/70 text-sm">{outcome}</p>
      <a
        href={calendlyUrl}
        target="_blank"
        rel="noopener"
        className={buttonClass("secondary", "self-start", true)}
      >
        Book a discovery call
      </a>
    </>
  );

  return (
    <>
      <div className="rounded-panel border-paper/15 hidden flex-col gap-4 border p-6 md:flex">
        <span className="text-paper/80 text-sm font-medium">
          What happens on the call · 45 min, free
        </span>
        {body}
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={buttonClass("secondary", "self-start md:hidden", true)}
      >
        <CalendarClock aria-hidden className="size-4" />
        What happens on the call
      </button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="What happens on the call · 45 min, free"
        dark
      >
        <div className="flex flex-col gap-5">{body}</div>
      </Sheet>
    </>
  );
}
