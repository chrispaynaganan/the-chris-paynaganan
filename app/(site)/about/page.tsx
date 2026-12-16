import Link from "next/link";
import type { Metadata } from "next";
import { getPassport, getProjects, getSite } from "@/lib/content";
import { buttonClass, glassButtonClass } from "@/components/ui/button";
import { GlassFill } from "@/components/ui/Glass";
import { Notice } from "@/components/ui/Notice";
import { Reveal } from "@/components/motion/Reveal";
import { PassportSection } from "@/components/stamps/PassportSection";
import { HostCard } from "@/components/about/HostCard";
import { Timeline } from "@/components/about/Timeline";
import { timeline } from "@/content/timeline";

export const metadata: Metadata = { title: "About Chris", alternates: { canonical: "/about" } };

const chip = "rounded-full border border-line-strong px-3.5 py-2 text-sm transition hover:border-ink";

export default async function AboutPage() {
  const [site, projects, passport] = await Promise.all([getSite(), getProjects(), getPassport()]);

  return (
    // overflow-x-clip: the passport stamps start scaled up before they land, which would
    // otherwise widen the page sideways on phones and tablets
    <main className="mx-auto flex max-w-site flex-col gap-16 overflow-x-clip px-gutter pt-12 pb-20">
      {/* Phones and tablets: cards on top (side by side on tablets), story below.
          Laptops: the cards stay put in a left column while the story scrolls. */}
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-16">
        <aside className="grid w-full gap-5 md:grid-cols-2 md:items-start lg:sticky lg:top-20 lg:w-80 lg:shrink-0 lg:grid-cols-1">
          <HostCard site={site} projects={projects} passport={passport} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <Reveal>
          <section className="flex animate-fade-up flex-col gap-4 border-b border-line pb-8">
            <h1 className="text-4xl font-medium tracking-tight md:text-hero">About Chris</h1>
            <ul className="flex flex-col gap-2.5">
              <li>Lives in {site.location}</li>
              <li>Works mostly by email, with calls when needed. Flexible across time zones.</li>
            </ul>
          </section>
          </Reveal>

          <Reveal>
          <section className="flex flex-col gap-6 border-b border-line pb-8">
            <h2 className="text-xl font-medium tracking-tight">How I got here</h2>
            <Timeline steps={timeline} />
            {/* The first story paragraph is the timeline above; the rest stays as written */}
            {site.story.slice(1).map((p) => (
              <p key={p.slice(0, 24)} className="text-xl">{p}</p>
            ))}
          </section>
          </Reveal>

          <Reveal>

          <section className="flex flex-col gap-4 border-b border-line pb-8">
            <h2 className="text-xl font-medium tracking-tight">What a karinderya taught me about design</h2>
            <p className="text-xl">{site.karinderya}</p>
            <ul className="flex flex-wrap gap-2">
              {site.interests.map((i) => <li key={i} className={chip}>{i}</li>)}
            </ul>
          </section>

          </Reveal>

          <Reveal>

          <section className="flex flex-col gap-4 border-b border-line pb-8">
            <h2 className="text-xl font-medium tracking-tight">House rules (how I work)</h2>
            <div className="grid gap-x-7 gap-y-4.5 sm:grid-cols-2">
              {site.houseRules.map((r) => (
                <div key={r.title} className="flex flex-col gap-1">
                  <span className="font-medium">{r.title}</span>
                  <span className="text-sm text-muted">{r.body}</span>
                </div>
              ))}
            </div>
          </section>

          </Reveal>

          <Reveal>

          <section className="flex flex-col gap-4 border-b border-line pb-8">
            <h2 className="text-xl font-medium tracking-tight">What’s in the toolbox</h2>
            {site.tools.map((g) => (
              <div key={g.group} className="flex flex-col gap-2">
                <span className="text-xs font-medium tracking-wider text-muted uppercase">{g.group}</span>
                <ul className="flex flex-wrap gap-2">
                  {g.items.map((t) => <li key={t} className={chip}>{t}</li>)}
                </ul>
              </div>
            ))}
            <Notice tone="info">{site.inTheWorks}</Notice>
          </section>

          </Reveal>

          <Reveal>

          <section className="flex flex-col gap-4 border-b border-line pb-8">
            <h2 className="text-xl font-medium tracking-tight">What clients say</h2>
            {site.testimonials.map((t) => (
              <figure key={t.name} className="flex max-w-xl flex-col gap-2.5 rounded-card border border-line-strong p-5">
                <span aria-label="5 out of 5 stars" className="text-sm tracking-widest">★★★★★</span>
                <blockquote className="">{t.quote}</blockquote>
                <figcaption className="flex items-center gap-3 pt-1">
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-medium text-paper">
                    {t.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                  <span className="flex flex-col">
                    <span className="font-medium">{t.name}</span>
                    <span className="text-sm text-muted">{t.title} · {t.year}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </section>

          </Reveal>

          <Reveal>

          <section id="contact" aria-labelledby="contact-title" className="flex scroll-mt-20 flex-col gap-4">
            <h2 id="contact-title" className="text-xl font-medium tracking-tight">Let’s talk</h2>
            <p className="text-xl">Roles, projects, rough ideas or just design talk. No detailed pitch needed.</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link href="/contact" className={glassButtonClass("primary")}><GlassFill variant="primary" />Send a message</Link>
              <a href={`mailto:${site.email}`} className={glassButtonClass("secondary")}><GlassFill variant="secondary" />Email me</a>
              <a href={site.calendlyUrl} target="_blank" rel="noopener" className={buttonClass("tertiary")}>Book a virtual coffee</a>
              {site.resumeUrl && <a href={site.resumeUrl} target="_blank" rel="noopener" className={buttonClass("tertiary")}>Résumé</a>}
              {site.socials.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noopener" className={buttonClass("tertiary")}>{s.label}</a>
              ))}
            </div>
          </section>

          </Reveal>
        </div>
      </div>

      <div className="border-t border-line pt-12">
        <PassportSection stamps={passport} id="about-passport" />
      </div>
    </main>
  );
}
