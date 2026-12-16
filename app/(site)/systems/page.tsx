import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getProjects } from "@/lib/content";
import { isPdf } from "@/lib/resource";
import { featuredSystems, moreSystems } from "@/content/systems";
import { projectLogos } from "@/content/walls";
import { SystemCard, Swatches } from "@/components/systems/SystemCard";
import { fontClass } from "./fonts";

export const metadata: Metadata = { title: "Systems", alternates: { canonical: "/systems" } };

/**
 * The design systems behind the projects. The two with a written-up system lead, each shown as
 * the system itself (cover, typefaces, colours, shape, what's inside) before it's opened; the
 * rest follow below, as read from their live sites.
 */
export default async function SystemsPage() {
  const projects = await getProjects();
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  const featured = featuredSystems.filter((s) => bySlug.get(s.slug)?.designSystemUrl);
  const more = moreSystems.filter((s) => bySlug.has(s.slug));

  return (
    <main className="mx-auto flex max-w-site flex-col gap-10 overflow-x-clip px-gutter pt-12 pb-20 md:pt-26">
      <div className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-4xl font-medium tracking-tight md:text-hero">Systems</h1>
        <p className="text-muted">The design systems behind my projects: the colours, type and rules each one is built from, open to read.</p>
      </div>

      {featured.length > 0 && (
        <section aria-label="Design systems" className="grid gap-4 md:grid-cols-2 lg:gap-5">
          {featured.map((s) => {
            const p = bySlug.get(s.slug)!;
            return (
              <SystemCard
                key={s.slug}
                system={s}
                name={p.name}
                logo={projectLogos[s.slug]}
                src={p.designSystemUrl!}
                docs={p.docsUrl ? { href: `/projects/${p.slug}/documentation`, pdf: isPdf(p.docsUrl) ? p.docsUrl : undefined } : undefined}
                fontClass={fontClass}
              />
            );
          })}
        </section>
      )}

      {more.length > 0 && (
        <section aria-labelledby="more-title" className="flex flex-col gap-6 pt-10">
          <div className="flex max-w-2xl flex-col gap-2">
            <h2 id="more-title" className="text-section font-medium tracking-tight">
              The rest, from their live sites
            </h2>
            <p className="text-muted">Not written up as systems yet. Here&rsquo;s what each one is made of, read from its own code.</p>
          </div>
          <ul className="border-line flex flex-col border-t">
            {more.map((s) => {
              const p = bySlug.get(s.slug)!;
              const logo = projectLogos[s.slug];
              return (
                <li key={s.slug} className="border-line grid gap-6 border-b py-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,3fr)] lg:items-center lg:gap-10">
                  <div className="flex items-center gap-4">
                    <span className={s.slug === "boses-filipina" ? "bg-ink flex size-12 shrink-0 items-center justify-center rounded-xl p-2" : "flex h-12 w-24 shrink-0 items-center"}>
                      {logo && (
                        // eslint-disable-next-line @next/next/no-img-element -- a small logo at its own size
                        <img src={logo} alt="" className="max-h-full w-auto max-w-full object-contain" />
                      )}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <Link href={`/projects/${s.slug}`} className="link-grow group flex items-center gap-1.5 self-start text-lg font-medium">
                        {p.name}
                        <ArrowRight aria-hidden strokeWidth={1.75} className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                      <span className="text-muted text-sm">{p.kind}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-x-8 gap-y-3">
                    {s.typefaces.map((t) => (
                      <span key={t.name} className="flex items-center gap-3">
                        <span aria-hidden className={`text-4xl leading-none ${fontClass[t.font]}`}>
                          Aa
                        </span>
                        <span className="flex flex-col">
                          <span className="font-medium">{t.name}</span>
                          <span className="text-muted text-sm">{t.role}</span>
                        </span>
                      </span>
                    ))}
                  </div>
                  <Swatches swatches={s.swatches} />
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}
