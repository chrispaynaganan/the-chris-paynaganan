import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { getProjects, getSite } from "@/lib/content";
import { HostPhoto } from "@/components/layout/HostPhoto";
import { ProjectExplorer } from "@/components/home/ProjectExplorer";
import { HowIWork } from "@/components/home/HowIWork";
import { Reviews } from "@/components/home/Reviews";
import { BusinessBand } from "@/components/home/BusinessBand";
import { Reveal } from "@/components/motion/Reveal";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const slide = {
  enter: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
  exit: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
} as const;

export default async function HomePage() {
  const [projects, site] = await Promise.all([getProjects(), getSite()]);
  // Tells Google who the site is about, so a search for the name can show it as one person.
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#chris`,
        name: site.name,
        alternateName: "Mark Christian Paynaganan",
        jobTitle: "Product Designer",
        url: SITE_URL,
        email: `mailto:${site.email}`,
        address: { "@type": "PostalAddress", addressLocality: "Lipa City", addressRegion: "Batangas", addressCountry: "PH" },
        knowsAbout: ["Product design", "UX design", "UI design", "Design systems", "Web development"],
        sameAs: site.socials.map((s) => s.url),
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: site.name, publisher: { "@id": `${SITE_URL}/#chris` } },
    ],
  };
  return (
    <ViewTransition enter={slide.enter} exit={slide.exit} default="none">
      <main className="mx-auto flex max-w-site flex-col gap-24 px-gutter pt-12 pb-15 md:pt-26">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        <ProjectExplorer
          projects={projects}
          intro={
            // A CSS animation rather than JavaScript, so the headline shows even before the page hydrates.
            <div id="hero" className="flex max-w-2xl flex-col gap-4">
              <h1 className="animate-rise text-4xl font-medium tracking-tight md:text-hero" style={{ animationDelay: "120ms" }}>
                I design products, then build them myself.
              </h1>
              <p className="animate-rise text-muted" style={{ animationDelay: "200ms" }}>
                Product &amp; experience designer based in Batangas. {projects.length} projects across healthcare, maritime, coaching, voice and
                e-commerce, written up like diary entries.
              </p>
            </div>
          }
        />

        {/* Each Suspense boundary below hydrates on its own, so the phone wakes the page up in
            short bursts instead of one long freeze. Nothing here suspends: the HTML is all sent up front. */}
        <Suspense>
          <Reveal y={12} duration={0.5}>
            <section aria-labelledby="host-teaser" className="flex max-w-2xl flex-col gap-5 rounded-panel border border-host-line bg-paper p-4 sm:flex-row sm:items-center">
              <HostPhoto src={site.photoUrl} name={site.name} className="size-24" />
              <div className="flex min-w-0 flex-1 flex-col gap-6">
                <div className="flex flex-col gap-4">
                  <h2 id="host-teaser" className="text-xl font-medium tracking-tight">
                    Meet your designer
                  </h2>
                  <p className="text-host-text">{site.hostTeaser}</p>
                </div>
                <Link href="/about" className="link-grow self-start text-sm font-medium">
                  Read my story
                </Link>
              </div>
            </section>
          </Reveal>
        </Suspense>

        <Suspense>
          <HowIWork site={site} />
        </Suspense>
        <Suspense>
          <Reviews projects={projects} site={site} />
        </Suspense>
        <Suspense>
          <BusinessBand site={site} />
        </Suspense>
      </main>
    </ViewTransition>
  );
}
