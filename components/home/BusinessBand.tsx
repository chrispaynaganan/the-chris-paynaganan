import Link from "next/link";
import { CalendarClock, PackagePlus, Wallet } from "lucide-react";
import type { SiteContent } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { ChromeFillLazy } from "./ChromeFillLazy";

/** "Starts at ₱39,000", from the cheapest bundle's own price. */
function startingPrice(site: SiteContent) {
  const prices = [...site.business.bundles, ...site.business.companyBundles]
    .map((b) => b.payInFull.php)
    .map((p) => ({ label: p, n: Number(p.replace(/[^\d.]/g, "")) }))
    .filter((p) => p.n > 0)
    .sort((a, b) => a.n - b.n);
  return prices[0]?.label ?? null;
}

/** "Care plan, payment integration, logo design, and more", from the real add-ons list. */
function addOnLine(site: SiteContent) {
  const names = [...new Set(site.business.addons.map((a) => a.name))];
  const picks = ["Care plan", "Payment integration", "Logo design"].filter((n) => names.includes(n));
  const list = (picks.length >= 2 ? picks : names.slice(0, 3)).map((n, i) => (i ? n.toLowerCase() : n));
  return list.length ? `${list.join(", ")}, and more.` : null;
}

/** "About 3-20 weeks, by bundle", from the bundles' own timelines. */
function timelineLine(site: SiteContent) {
  const b = site.business;
  const weeks = [...b.bundles, ...b.companyBundles].flatMap((x) => {
    const m = x.timeline?.match(/(\d+)\s*weeks?/);
    return m ? [Number(m[1])] : [];
  });
  if (!weeks.length) return null;
  const min = Math.min(...weeks);
  const max = Math.max(...weeks);
  return min === max ? `About ${min} weeks` : `About ${min}-${max} weeks, by bundle`;
}


/** The business panel: liquid-chrome shader under a dark scrim, copy on the left, the way in on the right. */
export function BusinessBand({ site }: { site: SiteContent }) {
  const price = startingPrice(site);
  const addOns = addOnLine(site);
  const timeline = timelineLine(site);
  const highlights = [
    ...(price ? [{ icon: <Wallet aria-hidden className="size-6" strokeWidth={1.5} />, title: `Starts at ${price}`, body: "Design + build. All from scratch.", w: "lg:w-42" }] : []),
    ...(addOns ? [{ icon: <PackagePlus aria-hidden className="size-6" strokeWidth={1.5} />, title: "Add-ons", body: addOns, w: "lg:w-49" }] : []),
    ...(timeline ? [{ icon: <CalendarClock aria-hidden className="size-6" strokeWidth={1.5} />, title: "Timeline", body: timeline, w: "lg:w-40" }] : []),
  ];

  return (
    <Reveal y={24} duration={0.6}>
      <section aria-labelledby="business-band" className="relative isolate overflow-hidden rounded-band bg-ink text-paper">
        <ChromeFillLazy className="absolute inset-0 -z-30 rounded-band" />
        <div aria-hidden className="absolute inset-0 -z-20 bg-ink/50 backdrop-blur-xs" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink from-12% to-transparent" />

        <div className="flex flex-col gap-10 px-6 py-8 md:px-15 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-2xl flex-col gap-12">
            <div className="flex flex-col gap-6">
              <h2 id="business-band" className="text-4xl font-medium md:text-band">
                Your website gets visits.
                <br />
                <span className="text-accent">It should get you clients.</span>
              </h2>
              <p className="max-w-xl text-sm italic">
                Freelance design and build for websites and mobile apps. I build stores because I run one. Oh, Yvi! is my own stationery shop, designed, built and
                operated by me.
              </p>
            </div>
            <ul className="grid grid-cols-3 gap-3 sm:gap-6 lg:flex lg:gap-8.5">
              {highlights.map((h) => (
                <li key={h.title} className={`flex min-w-0 flex-col gap-3 md:gap-4 ${h.w}`}>
                  {h.icon}
                  <span className="flex flex-col gap-2">
                    <span className="text-xs sm:text-sm">{h.title}</span>
                    <span className="text-xs text-on-dark-muted">{h.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex shrink-0 flex-col gap-3">
            <span className="flex items-center gap-2 text-xs font-medium">
              Explore
              <span className="explore-pill flex items-center gap-0.5 rounded-full p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- 2px decorative dots from the design */}
                <img src="/icons/pill-dot.svg" alt="" width={2} height={2} />
                Chris for Business
                {/* eslint-disable-next-line @next/next/no-img-element -- 2px decorative dots from the design */}
                <img src="/icons/pill-dot.svg" alt="" width={2} height={2} />
              </span>
            </span>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/business#bundles"
                className="group/cta flex h-11.25 items-center gap-2 rounded-full bg-mint/50 px-4 text-base font-medium text-mint-text shadow-pill transition duration-200 ease-in-out hover:bg-mint/60 active:scale-97"
              >
                See bundles
                {/* eslint-disable-next-line @next/next/no-img-element -- the design's arrow */}
                <img
                  src="/icons/arrow-up-right-green.svg"
                  alt=""
                  width={14}
                  height={14}
                  className="transition-transform duration-200 ease-in-out group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                />
              </Link>
              <Link
                href="/business#process"
                className="flex h-11.25 items-center rounded-full bg-paper/15 px-4 text-base font-medium text-paper shadow-pill transition duration-200 ease-in-out hover:bg-paper/25 active:scale-97"
              >
                How a project goes
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Reveal>
  );
}
