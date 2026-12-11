import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { Project, SiteContent } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { ReviewQuote } from "./ReviewQuote";

type Review = { name: string; role: string; project?: string; quote: string };

const real = (q: string) => !!q.trim() && !q.trim().startsWith("[");

/** Real testimonials only: the ones on projects, then the general ones in Site & About. */
export function collectReviews(projects: Project[], site: SiteContent): Review[] {
  const fromProjects = projects.flatMap((p) =>
    (p.testimonials ?? []).filter((t) => real(t.quote)).map((t) => ({ name: t.name, role: t.role, project: p.name, quote: t.quote.trim() })),
  );
  const fromSite = site.testimonials
    .filter((t) => real(t.quote))
    .map((t) => ({
      name: t.name,
      role: t.title,
      // The project their role names, e.g. "Founder, Resonate with Erwin" → Resonate
      project: projects.find((p) => t.title.toLowerCase().includes(p.name.toLowerCase()))?.name,
      quote: t.quote.trim(),
    }));
  const seen = new Set<string>();
  return [...fromProjects, ...fromSite].filter((r) => {
    const key = `${r.name}|${r.quote}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const slug = (name: string) => name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** A reviewer's photo from public/people/<their-name>.png, if there is one. */
function photoOf(name: string) {
  const file = `/people/${slug(name)}.png`;
  return fs.existsSync(path.join(process.cwd(), "public", file)) ? file : null;
}

const initials = (name: string) =>
  (name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/** "Co-Founder, Hustle & Muscle": the role, plus the project when the role doesn't already name it. */
const roleLine = (r: Review) => (r.project && !r.role.toLowerCase().includes(r.project.toLowerCase()) ? `${r.role}, ${r.project}` : r.role);

/** "What people say": a quiet stats line, then up to three review cards. */
export function Reviews({ projects, site }: { projects: Project[]; site: SiteContent }) {
  const all = collectReviews(projects, site);
  const reviews = all.slice(0, 3);
  if (!reviews.length) return null;

  const years = projects.flatMap((p) => (p.years.match(/\d{4}/g) ?? []).map(Number));
  const since = years.length ? Math.min(...years) : null;
  const { clients, teams } = site.home ?? {};
  const stats: React.ReactNode[] = [
    <><CountUp value={String(projects.length)} duration={0.8} /> projects</>,
    <><CountUp value={String(all.length)} duration={0.8} /> kind words</>,
    ...(clients ? [<><CountUp value={String(clients)} duration={0.8} /> clients</>] : []),
    ...(teams ? [<><CountUp value={String(teams)} duration={0.8} /> teams</>] : []),
    ...(since ? [<>Since {since}</>] : []),
  ];

  return (
    <section aria-labelledby="reviews" className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h2 id="reviews" className="text-section font-medium">
          What people say
        </h2>
        <p className="flex flex-wrap items-center gap-1.5 text-xs tracking-tight text-muted">
          {stats.map((s, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden className="size-0.75 rounded-full bg-muted" />}
              <span>{s}</span>
            </span>
          ))}
        </p>
      </div>
      {/* Phones: a swipeable row that snaps card by card. Tablets and up: a row of three. */}
      <ul className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-5 overflow-x-auto px-gutter pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0">
        {reviews.map((r, i) => {
          const photo = photoOf(r.name);
          return (
            <li key={`${r.name}-${i}`} className="w-4/5 max-w-sm shrink-0 snap-start lg:w-auto lg:max-w-none">
              <Reveal delay={i * 0.1} y={0} duration={0.4} className="h-full">
                <figure className="flex h-full flex-col justify-between gap-4 rounded-card border border-card-line p-4">
                  <ReviewQuote quote={r.quote} />
                  <figcaption className="flex items-center gap-3">
                    {photo ? (
                      <Image src={photo} alt="" width={32} height={32} className="size-8 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-medium text-paper">
                        {initials(r.name)}
                      </span>
                    )}
                    <span className="flex min-w-0 flex-col gap-2">
                      <span className="text-sm font-medium">{r.name}</span>
                      {r.role && <span className="text-xs text-muted italic">{roleLine(r)}</span>}
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
