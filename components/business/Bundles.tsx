"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Check, SlidersHorizontal } from "lucide-react";
import { SegmentedControl } from "glisse";
import { cn } from "@/lib/cn";
import { buttonClass } from "@/components/ui/button";
import { Sheet } from "@/components/ui/Sheet";
import { RollingNumber } from "@/components/motion/RollingNumber";
import PixelCard from "@/components/reactbits/PixelCard";
import type { Bundle, BuilderItem } from "@/types/content";
import { BundleBuilder } from "./BundleBuilder";

type Line = "business" | "personal";

/** How many inclusions a card shows before "See everything included" */
const SHOWN = 3;

/**
 * The bundle cards (3:4, swipe sideways on phones and tablets) with a For business | For personal
 * switch and a "Build custom" button that opens the bundle builder in a sheet. The full list of
 * inclusions and the "What's inside each bundle" price table open in sheets too, only when asked.
 */
export function Bundles({
  business,
  personal,
  notes,
  builder,
  initial = "business",
}: {
  business: Bundle[];
  personal: Bundle[];
  notes: { personal: string; business: string };
  builder: {
    rates: { personal: number; business: number };
    items: BuilderItem[];
  };
  initial?: Line;
}) {
  const [line, setLine] = useState<Line>(initial);
  const [building, setBuilding] = useState(false);
  const [inside, setInside] = useState(false);
  const [detail, setDetail] = useState<Bundle | null>(null);
  const bundles = line === "business" ? business : personal;
  const phases = bundles[0]?.breakdown?.map((p) => p.phase) ?? [];

  const choose = (name: string) => {
    setDetail(null);
    window.dispatchEvent(new CustomEvent("choose-bundle", { detail: name }));
    window.setTimeout(
      () =>
        document
          .getElementById("inquire")
          ?.scrollIntoView({ behavior: "smooth" }),
      150,
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
        <SegmentedControl
          aria-label="Which bundles to show"
          className="segmented-compact"
          items={[
            { value: "business", label: "For business" },
            { value: "personal", label: "For personal" },
          ]}
          value={line}
          onValueChange={(v) => setLine(v as Line)}
        />
        <button
          type="button"
          onClick={() => setBuilding(true)}
          className={buttonClass("secondary", "px-3 md:px-4", true)}
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          Build custom
        </button>
      </div>

      <div className="-mx-gutter scroll-px-gutter px-gutter flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
        {bundles.map((b, i) => {
          const lit = !!b.popular;
          const muted = lit ? "text-muted" : "text-paper/60";
          return (
            <motion.article
              // Keyed by position so switching lines rolls the prices instead of remounting the cards
              key={i}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -80px 0px" }}
              transition={{
                duration: 0.7,
                ease: [0.2, 0.7, 0.2, 1],
                delay: i * 0.12,
              }}
              className="ease-soft aspect-3/4 w-4/5 shrink-0 snap-start transition duration-500 sm:w-3/5 md:w-2/5 lg:w-auto lg:hover:-translate-y-1.5"
            >
              {/* React Bits PixelCard: pixels frame the card (faded toward the middle so the text stays clear) */}
              <PixelCard
                theme={lit ? "light" : "dark"}
                colors={
                  lit
                    ? ["#000000", "#404040", "#a3a3a3"]
                    : ["#ffffff", "#f5f5f5", "#d4d4d4"]
                }
                glowColor={lit ? "#737373" : "#d4d4d4"}
                shape="square"
                origin="center"
                gap={5}
                pixelSize={2}
                speed={35}
                revealDuration={600}
                spotlight={0.5}
                glow={0.5}
                opacity={0.35}
                fade={0.7}
                trigger="hover"
                clickPulse
                intro
                introDelay={i * 180}
                noFocus
              >
                <div
                  className={cn(
                    "flex h-full flex-col gap-4 p-6 md:p-7",
                    lit ? "text-ink" : "text-paper",
                  )}
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-2xl md:text-3xl">{b.name}</h3>
                      {lit && (
                        <span className="border-ink shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium">
                          Recommended
                        </span>
                      )}
                    </div>
                    {b.bestFor && (
                      <p className={cn("text-sm", muted)}>{b.bestFor}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <RollingNumber
                        value={b.payInFull.php}
                        className="text-4xl font-semibold tracking-tighter md:text-5xl"
                      />
                      <RollingNumber
                        value={b.payInFull.usd}
                        className={cn("text-sm", muted)}
                      />
                    </div>
                    <span className={cn("text-xs", muted)}>
                      {b.timeline
                        ? `${b.timeline} · paid by milestone`
                        : "Paid by milestone"}
                    </span>
                    {(b.valuedAt || b.save) && (
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        {b.valuedAt && (
                          <span className={cn("line-through", muted)}>
                            Valued at {b.valuedAt}
                          </span>
                        )}
                        {b.save && (
                          <span className="bg-ok-bg text-ok rounded-full px-2.5 py-1 font-medium">
                            {b.save}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div
                    className={cn(
                      "flex min-h-0 flex-1 flex-col gap-2.5 border-t pt-4",
                      lit ? "border-ink/15" : "border-paper/15",
                    )}
                  >
                    <ul className="flex flex-col gap-2">
                      {b.items.slice(0, SHOWN).map((it) => (
                        <li
                          key={it}
                          className={cn(
                            "flex items-start gap-2.5 text-sm",
                            lit ? "text-ink" : "text-paper/85",
                          )}
                        >
                          <Check
                            aria-hidden
                            className="mt-0.5 size-3.5 shrink-0 stroke-3"
                          />
                          <span className="line-clamp-2">{it}</span>
                        </li>
                      ))}
                    </ul>
                    {b.items.length > SHOWN && (
                      <button
                        type="button"
                        onClick={() => setDetail(b)}
                        className={cn(
                          "self-start text-sm underline underline-offset-4 hover:decoration-2",
                          lit ? "text-ink" : "text-paper",
                        )}
                      >
                        See everything included
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => choose(b.name)}
                    className={buttonClass(
                      lit ? "primary" : "secondary",
                      "w-full",
                      !lit,
                    )}
                  >
                    Start with {b.name}
                  </button>
                </div>
              </PixelCard>
            </motion.article>
          );
        })}
      </div>

      <p className="text-paper/60 text-sm">
        {line === "business" ? notes.business : notes.personal}{" "}
        {phases.length > 0 && (
          <button
            type="button"
            onClick={() => setInside(true)}
            className="text-paper cursor-pointer underline underline-offset-4 hover:decoration-2"
          >
            What’s inside each bundle
          </button>
        )}
      </p>

      {/* One bundle, everything it includes */}
      <Sheet
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail?.name ?? "Bundle"}
        dark
      >
        {detail && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-4xl font-semibold tracking-tighter">
                {detail.payInFull.php}
              </span>
              <span className="text-paper/60 text-sm">
                {detail.payInFull.usd}
                {detail.timeline ? ` · ${detail.timeline}` : ""}
              </span>
            </div>
            {detail.lead && (
              <p className="text-sm font-medium">{detail.lead}</p>
            )}
            <ul className="flex flex-col gap-3">
              {detail.items.map((it) => (
                <li key={it} className="text-paper/85 flex items-start gap-3">
                  <Check
                    aria-hidden
                    className="mt-1 size-4 shrink-0 stroke-3"
                  />{" "}
                  {it}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => choose(detail.name)}
              className={buttonClass("primary", "w-full", true)}
            >
              Start with {detail.name}
            </button>
          </div>
        )}
      </Sheet>

      {/* What's inside each bundle: value by phase, the price and the saving */}
      <Sheet
        open={inside}
        onClose={() => setInside(false)}
        title="What’s inside each bundle"
        dark
        size="lg"
      >
        <div className="flex flex-col gap-4">
          <p className="text-paper/70">
            Every part of a project is priced by the hours it takes, at one
            rate. A bundle costs less than its parts because each step feeds the
            next, with no hand-offs and no repeated work.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-xl border-collapse text-left text-sm">
              <thead>
                <tr className="border-paper/30 border-b">
                  <th
                    scope="col"
                    className="text-paper/60 py-3 pr-4 font-medium"
                  >
                    Phase
                  </th>
                  {bundles.map((b) => (
                    <th
                      key={b.name}
                      scope="col"
                      className="py-3 pr-4 text-right font-medium"
                    >
                      {b.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {phases.map((phase, r) => (
                  <tr key={phase} className="border-paper/10 border-b">
                    <th
                      scope="row"
                      className="text-paper/70 py-3 pr-4 font-normal"
                    >
                      {phase}
                    </th>
                    {bundles.map((b) => (
                      <td
                        key={b.name}
                        className="text-paper/85 py-3 pr-4 text-right tabular-nums"
                      >
                        {b.breakdown?.[r]?.php ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-paper/10 border-b">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    Valued at
                  </th>
                  {bundles.map((b) => (
                    <td
                      key={b.name}
                      className="py-3 pr-4 text-right font-medium tabular-nums"
                    >
                      {b.valuedAt ?? "—"}
                    </td>
                  ))}
                </tr>
                <tr className="border-paper/10 border-b">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    Your price
                  </th>
                  {bundles.map((b) => (
                    <td
                      key={b.name}
                      className="py-3 pr-4 text-right font-semibold tabular-nums"
                    >
                      {b.payInFull.php}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th
                    scope="row"
                    className="text-paper/70 py-3 pr-4 font-normal"
                  >
                    You save
                  </th>
                  {bundles.map((b) => (
                    <td
                      key={b.name}
                      className="text-paper/85 py-3 pr-4 text-right tabular-nums"
                    >
                      {b.save?.replace(/^Save\s*/, "") ?? "—"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Sheet>

      <BundleBuilder
        open={building}
        onClose={() => setBuilding(false)}
        initialLine={line}
        rates={builder.rates}
        items={builder.items}
        bundles={{ personal, business }}
      />
    </div>
  );
}
