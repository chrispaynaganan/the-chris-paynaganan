"use client";

import { useState } from "react";
import { SegmentedControl } from "glisse";
import { cn } from "@/lib/cn";
import { Reveal } from "@/components/motion/Reveal";
import type { SiteContent } from "@/types/content";

type AddOn = SiteContent["business"]["addons"][number];
type Line = "business" | "personal";

/**
 * One add-on as a card that flips: the name and price on the front, what's included on the back.
 * Hover flips it with a mouse; on touch screens, tap to flip and tap again to flip back.
 */
function FlipCard({ addon }: { addon: AddOn }) {
  const [flipped, setFlipped] = useState(false);
  // Each face also fades at the halfway point of the turn: Safari doesn't always hide a card's back
  const face =
    "col-start-1 row-start-1 flex flex-col rounded-card border p-4 backface-hidden transition-opacity duration-0 delay-250 md:p-5";
  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      aria-label={`${addon.name}, ${addon.php}. ${flipped ? addon.description : "Show what's included"}`}
      className="group h-full w-full cursor-pointer text-left perspective-normal"
    >
      <span
        className={cn(
          "ease-brand grid h-full min-h-48 transition-transform duration-500 transform-3d",
          flipped ? "rotate-y-180" : "pointer-fine:group-hover:rotate-y-180",
        )}
      >
        <span
          className={cn(
            face,
            "border-paper/15 bg-ink justify-between gap-4",
            flipped
              ? "opacity-0"
              : "opacity-100 pointer-fine:group-hover:opacity-0",
          )}
        >
          <span className="text-base md:text-lg">{addon.name}</span>
          <span className="flex flex-col">
            <span className="text-xl font-medium md:text-2xl">{addon.php}</span>
            <span className="text-paper/55 text-xs">{addon.usd}</span>
          </span>
        </span>
        <span
          className={cn(
            face,
            "border-paper bg-paper text-ink rotate-y-180 justify-between gap-3",
            flipped
              ? "opacity-100"
              : "opacity-0 pointer-fine:group-hover:opacity-100",
          )}
        >
          <span className="text-body text-xs md:text-sm">
            {addon.description}
          </span>
          <span className="text-sm font-medium">{addon.php}</span>
        </span>
      </span>
    </button>
  );
}

/** À la carte extras for the chosen line, followed by the ones that apply to everyone. */
export function AddOns({ addons }: { addons: AddOn[] }) {
  const [line, setLine] = useState<Line>("business");
  const forLine = addons.filter((a) => a.group === line);
  const shared = addons.filter((a) => !a.group || a.group === "all");

  const grid = (items: AddOn[]) => (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-6">
      {items.map((a, i) => (
        <li key={`${a.group}-${a.name}`}>
          <Reveal delay={(i % 6) * 0.05} y={12} className="h-full">
            <FlipCard addon={a} />
          </Reveal>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-10">
      <SegmentedControl
        aria-label="Which add-ons to show"
        className="self-start"
        items={[
          { value: "business", label: "For business" },
          { value: "personal", label: "For personal" },
        ]}
        value={line}
        onValueChange={(v) => setLine(v as Line)}
      />
      {forLine.length > 0 && grid(forLine)}
      {shared.length > 0 && (
        <div className="flex flex-col gap-6">
          <h3 className="text-xl">For everyone</h3>
          {grid(shared)}
        </div>
      )}
      <p className="text-paper/55 text-sm">
        Tap a card (or hover with a mouse) to see what’s included.
      </p>
    </div>
  );
}
