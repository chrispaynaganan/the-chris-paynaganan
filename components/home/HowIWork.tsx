import {
  FolderCheck,
  LifeBuoy,
  MonitorSmartphone,
  MousePointerClick,
  PencilRuler,
  ShoppingBag,
} from "lucide-react";
import type { SiteContent } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { DrawIcon } from "@/components/motion/DrawIcon";

/** "14 to 60 days of support", read from what the bundles actually include. */
function supportRange(site: SiteContent) {
  const b = site.business;
  const days = [...b.bundles, ...b.companyBundles]
    .flatMap((x) => x.items)
    .flatMap((line) =>
      [...line.matchAll(/(\d+) days of support/g)].map((m) => Number(m[1])),
    );
  if (!days.length) return null;
  const min = Math.min(...days);
  const max = Math.max(...days);
  return min === max
    ? `${min} days of support included with every bundle.`
    : `${min} to ${max} days of support included, depending on the bundle.`;
}

/** Like a listing's "What this place offers": icon, title and one line, in two columns. */
export function HowIWork({ site }: { site: SiteContent }) {
  const support = supportRange(site);
  const items = [
    {
      icon: <PencilRuler aria-hidden className="size-6" />,
      title: "Design and build, one person",
      body: "No handoff gaps. The person who designs it also ships it.",
    },
    {
      icon: <MonitorSmartphone aria-hidden className="size-6" />,
      title: "Websites and mobile apps",
      body: "From marketing sites and e-commerce stores to iOS/Android app design.",
    },
    {
      icon: <MousePointerClick aria-hidden className="size-6" />,
      title: "Figma to live site",
      body: "Clickable prototypes first, then a production build.",
    },
    {
      icon: <ShoppingBag aria-hidden className="size-6" />,
      title: "Real business experience",
      body: "I run my own online store, so I design for sales, not just looks.",
    },
    {
      icon: <FolderCheck aria-hidden className="size-6" />,
      title: "Clean handoff",
      body: "Organized files, documentation and walkthroughs at the end.",
    },
    ...(support
      ? [
          {
            icon: <LifeBuoy aria-hidden className="size-6" />,
            title: "Support after launch",
            body: support,
          },
        ]
      : []),
  ];

  return (
    <section
      aria-labelledby="how-i-work"
      className="border-line flex flex-col gap-8 border-t pt-12"
    >
      <h2 id="how-i-work" className="text-xl font-semibold">
        What you get when you work with me
      </h2>
      <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
        {items.map((it, i) => (
          <li key={it.title}>
            <Reveal
              delay={i * 0.07}
              y={12}
              duration={0.4}
              className="flex gap-4"
            >
              <DrawIcon delay={i * 70} className="pt-0.5">
                {it.icon}
              </DrawIcon>
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="font-medium">{it.title}</h3>
                <p className="text-muted">{it.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
