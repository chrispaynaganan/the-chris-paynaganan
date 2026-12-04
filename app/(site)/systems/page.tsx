import type { Metadata } from "next";
import Link from "next/link";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = { title: "Systems" };

/** Every design system and set of documentation from the projects, in one place. */
export default async function SystemsPage() {
  const projects = await getProjects();
  const withDocs = projects.filter((p) => p.designSystemUrl || p.docsUrl);

  return (
    <main className="mx-auto flex max-w-site flex-col gap-10 px-gutter pt-12 pb-20 md:pt-26">
      <div className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-4xl font-medium tracking-tight md:text-hero">Systems</h1>
        <p className="text-muted">The design systems and documentation behind my projects, open to read.</p>
      </div>
      {withDocs.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {withDocs.map((p) => (
            <li key={p.slug} className="flex flex-col gap-5 rounded-card border border-card-line p-6">
              <div className="flex flex-col gap-1">
                <Link href={`/projects/${p.slug}`} className="link-grow self-start text-lg font-medium">
                  {p.name}
                </Link>
                <span className="text-sm text-muted">{p.kind}</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {p.designSystemUrl && (
                  <Link href={`/projects/${p.slug}/design-system`} className="flex h-9 items-center rounded-full bg-ink px-4 text-sm font-medium text-paper transition hover:bg-ink-soft">
                    Design system
                  </Link>
                )}
                {p.docsUrl && (
                  <Link href={`/projects/${p.slug}/documentation`} className="flex h-9 items-center rounded-full border border-ink px-4 text-sm font-medium transition hover:bg-surface">
                    Documentation
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">Nothing published yet. Check back soon.</p>
      )}
    </main>
  );
}
