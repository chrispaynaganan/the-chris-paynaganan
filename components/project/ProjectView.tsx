import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { getProject, getProjects, getStampsFor } from "@/lib/content";
import { ProjectExplorer } from "@/components/project/explorer/ProjectExplorer";

const slide = {
  enter: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
  exit: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
} as const;

const SITE = "https://www.chrispaynaganan.com";

/**
 * The project page. A locked (NDA) project shows only its title and a password box unless
 * `unlocked` is set, which only the dynamic /projects/[slug]/unlocked route does after checking the cookie.
 * Everything else, the menu bar included, lives in ProjectExplorer.
 */
export async function ProjectView({ slug, unlocked = false }: { slug: string; unlocked?: boolean }) {
  const project = await getProject(slug);
  if (!project) notFound();
  const locked = !!project.locked && !unlocked;

  const [all, stamps] = await Promise.all([getProjects(), getStampsFor(project)]);
  const i = all.findIndex((p) => p.slug === slug);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];

  // A locked project sends only what its locked page shows: nothing past the title reaches the browser
  const shown = locked
    ? { ...project, screenshots: [], facts: [], stats: [], entries: [], testimonials: [], docsUrl: undefined, designSystemUrl: undefined }
    : project;

  return (
    <ViewTransition enter={slide.enter} exit={slide.exit} default="none">
      <main className="mx-auto flex w-full max-w-site flex-col px-gutter pt-4 pb-20">
        <ProjectExplorer
          project={shown}
          stamps={locked ? [] : stamps}
          prev={{ slug: prev.slug, name: prev.name }}
          next={{ slug: next.slug, name: next.name }}
          url={`${SITE}/projects/${project.slug}`}
          locked={locked}
        />
      </main>
    </ViewTransition>
  );
}
