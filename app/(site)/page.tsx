import Link from "next/link";
import { HostPhoto } from "@/components/layout/HostPhoto";
import { ViewTransition } from "react";
import { categories, getProjects, getSite } from "@/lib/content";
import { ProjectExplorer } from "@/components/home/ProjectExplorer";
import { HowIWork } from "@/components/home/HowIWork";
import { Reviews } from "@/components/home/Reviews";
import { BusinessBand } from "@/components/home/BusinessBand";
import { Availability } from "@/components/home/Availability";
import { Reveal } from "@/components/motion/Reveal";
import { buttonClass } from "@/components/ui/button";

const slide = {
  enter: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
  exit: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
} as const;

export default async function HomePage() {
  const [projects, site] = await Promise.all([getProjects(), getSite()]);
  return (
    <ViewTransition enter={slide.enter} exit={slide.exit} default="none">
      <main className="flex flex-col gap-16 pt-8 pb-20">
        <div className="mx-auto flex w-full max-w-site flex-col gap-16 px-gutter">
          <ProjectExplorer
            projects={projects}
            categories={categories}
            intro={
              // A CSS animation rather than JavaScript, so the headline shows even before the page
              // hydrates. It rises in just after the search bar and is fully in place within a second.
              <div id="hero" className="flex flex-col gap-1.5">
                <h1 className="animate-rise text-2xl font-semibold tracking-tight md:text-3xl" style={{ animationDelay: "320ms" }}>
                  I design products, then build them myself.
                </h1>
                <p className="max-w-3xl animate-rise text-muted" style={{ animationDelay: "400ms" }}>
                  Product &amp; experience designer based in Batangas. {projects.length} projects across healthcare, maritime, coaching, voice and
                  e-commerce, written up like diary entries.
                </p>
                <div className="flex animate-rise flex-wrap gap-3 pt-3" style={{ animationDelay: "480ms" }}>
                  <Link href="/contact" className={buttonClass("primary")}>
                    Let&apos;s talk
                  </Link>
                  <Link href="/about" className={buttonClass("secondary")}>
                    Read my story
                  </Link>
                </div>
              </div>
            }
          />

          <section aria-labelledby="host-teaser" className="flex flex-wrap items-center gap-8 border-t border-line pt-12">
            <Reveal y={0} scale={0.96} duration={0.5}>
              <HostPhoto src={site.photoUrl} name={site.name} className="size-24" />
            </Reveal>
            <Reveal y={12} delay={0.1} duration={0.5} className="flex min-w-0 flex-1 basis-96 flex-col gap-2">
              <h2 id="host-teaser" className="text-xl font-semibold">
                Meet your host
              </h2>
              <p className="max-w-3xl text-xl">{site.hostTeaser}</p>
              <Link href="/about" className="link-grow self-start text-sm font-medium">
                Read my story
              </Link>
            </Reveal>
          </section>

          <HowIWork site={site} />
          <Reviews projects={projects} site={site} />
        </div>

        <BusinessBand site={site} />

        <div className="mx-auto w-full max-w-site px-gutter">
          <Availability site={site} />
        </div>
      </main>
    </ViewTransition>
  );
}
