"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { FeaturedSystem } from "@/content/systems";
import { PdfReader } from "@/components/reader/PdfReader";
import { cn } from "@/lib/cn";

/*
 * A featured design system on the Systems page: its cover (page 1 of the PDF), then the system
 * itself, typefaces, colours and shape, and what's inside, before anyone opens it.
 * Opening it, the cover grows from its place on the card to the middle of the screen, and the
 * reader takes over from there (Motion's shared layout, the one animation on the page).
 * Hustle & Muscle's card is dark, like its screens; the rest are light.
 */
export function SystemCard({
  system,
  name,
  logo,
  src,
  docs,
  fontClass,
}: {
  system: FeaturedSystem;
  name: string;
  logo?: string;
  /** The design system PDF */
  src: string;
  /** The project documentation, when there is some */
  docs?: { href: string; pdf?: string };
  fontClass: Record<string, string>;
}) {
  const reduce = useReducedMotion();
  const [growing, setGrowing] = useState(false);
  const [reading, setReading] = useState<{ src: string; title: string } | null>(
    null,
  );
  const dark = system.dark;
  const coverId = `cover-${system.slug}`;
  const ratio = {
    aspectRatio: `${system.cover.width} / ${system.cover.height}`,
  };

  const open = () => {
    if (reduce) setReading({ src, title: `${name} · Design system` });
    else setGrowing(true);
  };

  return (
    <article
      className={cn(
        "rounded-panel @container flex min-w-0 flex-col overflow-hidden",
        dark ? "bg-ink text-paper" : "bg-surface text-ink",
      )}
    >
      <button
        type="button"
        onClick={open}
        aria-label={`Open the ${name} design system`}
        className="group cursor-pointer p-3 pb-0"
      >
        {!growing && (
          <motion.div
            layoutId={coverId}
            style={ratio}
            className="rounded-card relative overflow-hidden"
          >
            <Image
              src={system.cover.src}
              alt=""
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="ease-soft object-cover transition-transform duration-500 group-hover:scale-102"
            />
          </motion.div>
        )}
        {growing && <div style={ratio} />}
      </button>

      <div className="flex flex-1 flex-col gap-6 p-5 @lg:gap-8 @lg:p-8">
        <header className="flex items-center gap-4">
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element -- a small logo at its own size
            <img
              src={logo}
              alt=""
              className="max-h-10 w-auto max-w-28 object-contain"
            />
          )}
          <div className="flex flex-col gap-0.5">
            <h2 className="text-2xl font-medium tracking-tight">
              <Link href={`/projects/${system.slug}`} className="link-grow">
                {name}
              </Link>
            </h2>
            <p
              className={cn(
                "text-sm",
                dark ? "text-on-dark-muted" : "text-muted",
              )}
            >
              {system.edition} · {system.pages} pages
            </p>
          </div>
        </header>

        <p
          className={cn(
            "text-2xl leading-tight tracking-tight @lg:text-3xl",
            fontClass[system.typefaces[0].font],
          )}
        >
          {system.line}
        </p>

        <dl className="flex flex-col gap-5 @lg:gap-6">
          <div className="flex flex-col gap-3">
            <dt
              className={cn(
                "text-xs font-medium tracking-wide uppercase",
                dark ? "text-on-dark-muted" : "text-muted",
              )}
            >
              Type
            </dt>
            <dd className="flex flex-wrap gap-x-8 gap-y-3">
              {system.typefaces.map((t) => (
                <span key={t.name} className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={cn(
                      "text-4xl leading-none @lg:text-5xl",
                      fontClass[t.font],
                    )}
                  >
                    Aa
                  </span>
                  <span className="flex flex-col">
                    <span className="font-medium">{t.name}</span>
                    <span
                      className={cn(
                        "text-sm",
                        dark ? "text-on-dark-muted" : "text-muted",
                      )}
                    >
                      {t.role}
                    </span>
                  </span>
                </span>
              ))}
            </dd>
          </div>
          <div className="flex flex-col gap-3">
            <dt
              className={cn(
                "text-xs font-medium tracking-wide uppercase",
                dark ? "text-on-dark-muted" : "text-muted",
              )}
            >
              Colour
            </dt>
            <dd>
              <Swatches swatches={system.swatches} dark={dark} />
            </dd>
          </div>
          <div className="flex flex-col gap-3">
            <dt
              className={cn(
                "text-xs font-medium tracking-wide uppercase",
                dark ? "text-on-dark-muted" : "text-muted",
              )}
            >
              Shape
            </dt>
            <dd className={dark ? "text-on-dark-muted" : "text-body"}>
              {system.shape}
            </dd>
          </div>
          {/* Left out of narrow cards (tablets) so the two side by side stay short */}
          <div className="hidden flex-col gap-3 @lg:flex">
            <dt
              className={cn(
                "text-xs font-medium tracking-wide uppercase",
                dark ? "text-on-dark-muted" : "text-muted",
              )}
            >
              What&rsquo;s inside
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {system.sections.map((s) => (
                  <li
                    key={s}
                    className={cn(
                      "rounded-full border px-3 py-1 text-sm",
                      dark ? "border-paper/20" : "border-line-strong",
                    )}
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap gap-3">
          <button
            type="button"
            onClick={open}
            className={cn(
              "flex h-11 cursor-pointer items-center rounded-full px-5 text-sm font-medium transition duration-150 active:scale-97",
              dark
                ? "bg-paper text-ink hover:bg-placeholder"
                : "bg-ink text-paper hover:bg-ink-soft",
            )}
          >
            Open the design system
          </button>
          {docs &&
            (docs.pdf ? (
              <button
                type="button"
                onClick={() =>
                  setReading({
                    src: docs.pdf!,
                    title: `${name} · Documentation`,
                  })
                }
                className={cn(
                  "flex h-11 cursor-pointer items-center rounded-full border px-5 text-sm font-medium transition duration-150 active:scale-97",
                  dark
                    ? "border-paper/40 hover:bg-paper/10"
                    : "border-ink hover:bg-placeholder",
                )}
              >
                Documentation
              </button>
            ) : (
              <Link
                href={docs.href}
                className={cn(
                  "flex h-11 items-center gap-1.5 rounded-full border px-5 text-sm font-medium transition duration-150 active:scale-97",
                  dark
                    ? "border-paper/40 hover:bg-paper/10"
                    : "border-ink hover:bg-placeholder",
                )}
              >
                Documentation
                <ArrowUpRight
                  aria-hidden
                  strokeWidth={1.75}
                  className="size-4"
                />
              </Link>
            ))}
        </div>
      </div>

      {/* The cover growing into the reader */}
      <AnimatePresence>
        {growing && (
          <motion.div
            key="grow"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="bg-ink/70 fixed inset-0 z-60 flex items-center justify-center p-4 md:p-12"
          >
            <motion.div
              layoutId={coverId}
              style={ratio}
              transition={{ type: "spring", duration: 0.5, bounce: 0.1 }}
              onLayoutAnimationComplete={() => {
                setReading({ src, title: `${name} · Design system` });
                setGrowing(false);
              }}
              className="rounded-panel relative w-full max-w-6xl overflow-hidden shadow-2xl"
            >
              <Image
                src={system.cover.src}
                alt=""
                fill
                sizes="72rem"
                className="object-cover"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {reading && (
        <PdfReader
          open
          onClose={() => setReading(null)}
          src={reading.src}
          title={reading.title}
        />
      )}
    </article>
  );
}

/** A project's colours: a swatch, its token name and its hex */
export function Swatches({
  swatches,
  dark = false,
}: {
  swatches: { name: string; hex: string }[];
  dark?: boolean;
}) {
  return (
    // Six across once its own box is wide enough (a half-width card on a tablet isn't)
    <div className="@container">
      <ul className="grid grid-cols-3 gap-x-3 gap-y-4 @sm:grid-cols-6">
        {swatches.map((s) => (
          <li key={s.name} className="flex flex-col gap-1.5">
            <span
              aria-hidden
              style={{ backgroundColor: s.hex }}
              className={cn(
                "h-12 rounded-xl border",
                dark ? "border-paper/15" : "border-line",
              )}
            />
            <span className="text-xs font-medium">{s.name}</span>
            <span
              className={cn(
                "font-mono text-xs uppercase",
                dark ? "text-on-dark-muted" : "text-muted",
              )}
            >
              {s.hex}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
