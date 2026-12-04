import type { Project, SiteContent } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";

type Review = { name: string; role: string; project?: string; quote: string };

const real = (q: string) => !!q.trim() && !q.trim().startsWith("[");

/** Real testimonials only: the ones on projects, then the general ones in Site & About. */
export function collectReviews(projects: Project[], site: SiteContent): Review[] {
  const fromProjects = projects.flatMap((p) =>
    (p.testimonials ?? [])
      .filter((t) => real(t.quote))
      .map((t) => ({
        name: t.name,
        role: t.role,
        project: p.name,
        quote: t.quote.trim(),
      })),
  );
  const fromSite = site.testimonials
    .filter((t) => real(t.quote))
    .map((t) => ({
      name: t.name,
      role: t.title,
      // The project their role names, e.g. "Founder, Resonate with Erwin" → Resonate
      project: projects.find((p) =>
        t.title.toLowerCase().includes(p.name.toLowerCase()),
      )?.name,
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

const initials = (name: string) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** Like a listing's review block: a stats line, then up to three review cards. */
export function Reviews({
  projects,
  site,
}: {
  projects: Project[];
  site: SiteContent;
}) {
  const reviews = collectReviews(projects, site).slice(0, 3);
  if (!reviews.length) return null;

  const years = projects.flatMap((p) =>
    (p.years.match(/\d{4}/g) ?? []).map(Number),
  );
  const since = years.length ? Math.min(...years) : null;
  const { clients, teams } = site.home ?? {};
  const stats: React.ReactNode[] = [
    <>
      <CountUp value={String(projects.length)} duration={0.8} /> projects
    </>,
    ...(clients
      ? [
          <>
            <CountUp value={String(clients)} duration={0.8} /> clients
          </>,
        ]
      : []),
    ...(teams
      ? [
          <>
            <CountUp value={String(teams)} duration={0.8} /> teams
          </>,
        ]
      : []),
    ...(since ? [<>since {since}</>] : []),
  ];

  return (
    <section
      aria-labelledby="reviews"
      className="border-line flex flex-col gap-8 border-t pt-12"
    >
      <div className="flex flex-col gap-2">
        <h2 id="reviews" className="text-xl font-semibold">
          What people say
        </h2>
        <p className="flex flex-wrap items-center gap-x-2 text-lg font-medium">
          {stats.map((s, i) => (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>·</span>}
              <span>{s}</span>
            </span>
          ))}
        </p>
      </div>
      {/* Phones: a swipeable row that snaps card by card. Tablets and up: a row of three. */}
      <ul className="-mx-gutter scroll-px-gutter px-gutter flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
        {reviews.map((r, i) => (
          <li
            key={`${r.name}-${i}`}
            className="w-4/5 max-w-sm shrink-0 snap-start md:w-auto md:max-w-none"
          >
            <Reveal delay={i * 0.1} y={0} duration={0.4} className="h-full">
              <figure className="rounded-card border-line-strong flex h-full flex-col gap-5 border p-6">
                <figcaption className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="bg-ink text-paper flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-medium"
                  >
                    {initials(r.name)}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="font-medium">{r.name}</span>
                    {r.role && (
                      <span className="text-muted text-sm">{r.role}</span>
                    )}
                    {r.project && (
                      <span className="text-muted text-sm">{r.project}</span>
                    )}
                  </span>
                </figcaption>
                <blockquote>“{r.quote}”</blockquote>
              </figure>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
