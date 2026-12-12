import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { TimelineStep } from "@/content/timeline";

/** Chris's path to design, one step per row: year, what, where, and a line about it. */
export function Timeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="flex flex-col">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={s.title} className="grid grid-cols-[2.75rem_1rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[5rem_1rem_minmax(0,1fr)]">
            <span className="pt-0.5 text-sm font-medium tabular-nums text-muted">{s.year}</span>
            <span aria-hidden className="relative flex justify-center">
              <span className={last ? "bg-ink z-1 mt-1.5 size-3 rounded-full" : "border-ink bg-paper z-1 mt-1.5 size-3 rounded-full border-2"} />
              {!last && <span className="bg-line-strong absolute top-3 bottom-0 w-px" />}
            </span>
            <div className="flex flex-col gap-0.5 pb-7">
              <span className="font-medium">
                {s.title}
                {s.place && <span className="text-muted font-normal"> · {s.place}</span>}
              </span>
              <span className="text-body">
                {s.caption}
                {s.href && (
                  <>
                    {" "}
                    <Link href={s.href} className="link-grow group inline-flex items-center gap-1 whitespace-nowrap">
                      See it
                      <ArrowRight aria-hidden strokeWidth={1.75} className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </>
                )}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
