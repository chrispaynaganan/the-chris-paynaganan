import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SiteContent } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { buttonClass } from "@/components/ui/button";

/** "Care plan, payment integration, logo design", from the real add-ons list. */
function addOnLine(site: SiteContent) {
  const names = [...new Set(site.business.addons.map((a) => a.name))];
  const picks = ["Care plan", "Payment integration", "Logo design"].filter(
    (n) => names.includes(n),
  );
  const list = (picks.length >= 2 ? picks : names.slice(0, 3)).map((n, i) =>
    i ? n.toLowerCase() : n,
  );
  return list.length ? `${list.join(", ")} and more` : null;
}

/** "About 3–20 weeks", from the bundles' own timelines. */
function timelineLine(site: SiteContent) {
  const b = site.business;
  const weeks = [...b.bundles, ...b.companyBundles].flatMap((x) => {
    const m = x.timeline?.match(/(\d+)\s*weeks?/);
    return m ? [Number(m[1])] : [];
  });
  if (!weeks.length) return null;
  const min = Math.min(...weeks);
  const max = Math.max(...weeks);
  return min === max
    ? `About ${min} weeks`
    : `About ${min}–${max} weeks, by bundle`;
}

/** The one black band on the home page, in the style of the old "For clients" card. */
export function BusinessBand({ site }: { site: SiteContent }) {
  const addOns = addOnLine(site);
  const timeline = timelineLine(site);
  const highlights = [
    { title: "Bundles from $990", body: "Design + build" },
    ...(addOns ? [{ title: "Add-ons", body: addOns }] : []),
    ...(timeline ? [{ title: "Timeline", body: timeline }] : []),
  ];

  return (
    <Reveal y={24} duration={0.6}>
      <section
        aria-labelledby="business-band"
        className="bg-ink text-paper relative isolate overflow-hidden"
      >
        <div className="max-w-site px-gutter mx-auto flex flex-col gap-10 py-16 md:py-20 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div className="flex max-w-3xl flex-col gap-6">
            <span className="border-paper self-start rounded border px-2 py-1 text-xs font-medium tracking-widest uppercase">
              Chris for Business
            </span>
            <h2
              id="business-band"
              className="text-3xl font-semibold tracking-tight md:text-4xl"
            >
              I build websites that make you money.
            </h2>
            <p className="text-paper/80 text-lg">
              Freelance design and build for websites and mobile apps. I build
              stores because I run one. Oh, Yvi! is my own stationery shop,
              designed, built and operated by me.
            </p>
            <ul className="grid gap-4 pt-2 sm:grid-cols-3">
              {highlights.map((h) => (
                <li
                  key={h.title}
                  className="border-paper/20 flex flex-col gap-1 border-t pt-3"
                >
                  <span className="text-sm font-medium">{h.title}</span>
                  <span className="text-paper/70 text-sm">{h.body}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-5">
            <Link
              href="/business#bundles"
              className={buttonClass("primary", "group/cta", true)}
            >
              See bundles
              <ArrowRight
                aria-hidden
                className="size-4 -translate-x-1 opacity-0 transition duration-200 ease-in-out group-hover/cta:translate-x-0 group-hover/cta:opacity-100 group-focus-visible/cta:translate-x-0 group-focus-visible/cta:opacity-100"
              />
            </Link>
            <Link
              href="/business#process"
              className={buttonClass("tertiary", undefined, true)}
            >
              How a project goes
            </Link>
          </div>
        </div>
        {/* Decorative ring in the corner, slowly turning (the dot shows it moving) */}
        <span
          aria-hidden
          className="animate-orbit border-paper/20 pointer-events-none absolute -right-20 -bottom-20 -z-10 size-72 rounded-full border motion-reduce:animate-none"
        >
          <span className="bg-paper/40 absolute top-1/2 -left-1 size-2 -translate-y-1/2 rounded-full" />
        </span>
      </section>
    </Reveal>
  );
}
