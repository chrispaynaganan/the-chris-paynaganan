"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * One column of the footer directory. On phones it folds into a tap-to-open row (like apple.com);
 * from tablets up it's always open with a plain heading.
 */
export function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="flex flex-col border-b border-line-strong md:gap-2.5 md:border-none">
      <h2 className="hidden font-semibold text-ink md:block">{title}</h2>
      <h2 className="md:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full cursor-pointer items-center justify-between py-3 text-left text-sm text-ink"
        >
          {title}
          <ChevronDown aria-hidden className={cn("size-4 text-muted transition-transform duration-200 ease-in-out", open && "rotate-180")} />
        </button>
      </h2>
      <ul id={id} className={cn("flex-col gap-2 pb-4 pl-3 md:flex md:pb-0 md:pl-0", open ? "flex" : "hidden")}>
        {children}
      </ul>
    </div>
  );
}
