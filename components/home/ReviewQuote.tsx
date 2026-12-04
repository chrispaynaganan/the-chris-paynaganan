"use client";

import { useEffect, useRef, useState } from "react";

/** A quote clamped to three lines, with "Read more" only when there's more to read. */
export function ReviewQuote({ quote }: { quote: string }) {
  const ref = useRef<HTMLQuoteElement>(null);
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setClamped(el.scrollHeight > el.clientHeight + 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <blockquote ref={ref} className={open ? "text-pretty" : "line-clamp-3 text-pretty"}>
        {quote}
      </blockquote>
      {(clamped || open) && (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="link-grow cursor-pointer self-start font-medium">
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
