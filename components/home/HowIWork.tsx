import { FolderCheck, LifeBuoy, MonitorSmartphone, MousePointerClick, PencilRuler, ShoppingBag } from "lucide-react";
import type { SiteContent } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { DrawIcon } from "@/components/motion/DrawIcon";

/** "14 to 60 days of support", read from what the bundles actually include. */
function supportRange(site: SiteContent) {
  const b = site.business;
  const days = [...b.bundles, ...b.companyBundles]
    .flatMap((x) => x.items)
    .flatMap((line) => [...line.matchAll(/(\d+) days of support/g)].map((m) => Number(m[1])));
  if (!days.length) return null;
  const min = Math.min(...days);
  const max = Math.max(...days);
  return min === max ? `${min} days of support included with every bundle.` : `${min} to ${max} days of support included, depending on the bundle.`;
}


/** Six things you get, in one row on wide screens: icon, title and one line. */
export function HowIWork({ site }: { site: SiteContent }) {
  const support = supportRange(site);
  const items = [
    { icon: <PencilRuler aria-hidden className="size-6" strokeWidth={1.5} />, title: "Design and build, one person", body: "No handoff gaps. The person who designs it also ships it." },
    { icon: <MousePointerClick aria-hidden className="size-6" strokeWidth={1.5} />, title: "Figma to live site", body: "Clickable prototypes first, then a production build." },
    { icon: <FolderCheck aria-hidden className="size-6" strokeWidth={1.5} />, title: "Clean handoff", body: "Organized files, documentation and walkthroughs at the end." },
    { icon: <MonitorSmartphone aria-hidden className="size-6" strokeWidth={1.5} />, title: "Websites and mobile apps", body: "From marketing sites and e-commerce stores to iOS/Android app design." },
    { icon: <ShoppingBag aria-hidden className="size-6" strokeWidth={1.5} />, title: "Real business experience", body: "I run my own online store, so I design for sales, not just looks." },
    ...(support ? [{ icon: <LifeBuoy aria-hidden className="size-6" strokeWidth={1.5} />, title: "Support after launch", body: support }] : []),
  ];

  return (
    <section aria-labelledby="how-i-work" className="flex flex-col gap-12">
      <h2 id="how-i-work" className="text-section font-medium">
        What you get when you work with me
      </h2>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-5 md:gap-y-10 lg:grid-cols-3 xl:grid-cols-6">
        {items.map((it, i) => (
          <li key={it.title}>
            <Reveal delay={i * 0.07} y={12} duration={0.4} className="flex flex-col gap-6">
              <DrawIcon delay={i * 70}>{it.icon}</DrawIcon>
              <div className="flex flex-col gap-3">
                <h3 className="text-base font-medium tracking-tight">{it.title}</h3>
                <p className="text-xs text-muted">{it.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
