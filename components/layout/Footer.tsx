import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getProjects, getSite } from "@/lib/content";
import { FooterColumn } from "./FooterColumn";
import { FooterAvailability } from "./FooterAvailability";

type FooterLink = { label: string; href: string; external?: boolean; note?: string; arrow?: boolean };

/**
 * Laid out like apple.com's footer: a light grey band, small type, a directory of quiet
 * link columns (folding on phones), one line about availability, then the legal line.
 */
export async function Footer() {
  const [site, projects] = await Promise.all([getSite(), getProjects()]);
  const linkClass = "text-body underline decoration-transparent underline-offset-2 transition-colors duration-150 hover:decoration-current";

  const columns: { title: string; links: FooterLink[] }[] = [
    { title: "Projects", links: projects.map((p) => ({ label: p.name, href: `/projects/${p.slug}` })) },
    {
      title: "Chris",
      links: [
        { label: "About me", href: "/about" },
        ...(site.resumeUrl ? [{ label: "Résumé (PDF)", href: site.resumeUrl, external: true }] : []),
        { label: "Gallery", href: "/gallery" },
        { label: "Book a virtual coffee", href: site.calendlyUrl, external: true },
      ],
    },
    {
      title: "Chris for Business",
      links: [
        { label: "Bundles", href: "/business#bundles" },
        { label: "Add-ons", href: "/business#addons" },
        { label: "How a project goes", href: "/business#process" },
        { label: "FAQ", href: "/business#faq" },
        { label: "Start a project", href: "/business#inquire" },
      ],
    },
    {
      title: "Connect",
      links: [
        { label: "Contact", href: "/contact" },
        { label: "Email me", href: `mailto:${site.email}`, external: true },
        ...site.socials.map((s) => ({ label: s.label, href: s.url, external: true })),
      ],
    },
    {
      title: "My stationery shop",
      links: [{ label: "Oh, Yvi!", href: site.enterprise.url, external: true, arrow: true, note: "Papered goodness. Stationery made in Lipa, Batangas." }],
    },
  ];

  return (
    <footer className="w-full bg-surface text-xs text-muted">
      <div className="mx-auto max-w-site px-gutter pt-8 pb-28 md:pt-10 md:pb-6">
        <nav aria-label="Site directory" className="grid md:grid-cols-5 md:gap-x-8">
          {columns.map((col) => (
            <FooterColumn key={col.title} title={col.title}>
              {col.links.map((l) => (
                <li key={l.label} className="flex flex-col gap-1">
                  {l.external ? (
                    <a
                      href={l.href}
                      target={l.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noopener"
                      className={l.arrow ? `group inline-flex items-center gap-0.5 self-start ${linkClass}` : linkClass}
                    >
                      {l.label}
                      {l.arrow && (
                        <ArrowUpRight aria-hidden className="size-3 transition-transform duration-200 ease-in-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      )}
                      {!l.href.startsWith("mailto:") && <span className="sr-only"> (opens in a new tab)</span>}
                    </a>
                  ) : (
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                    </Link>
                  )}
                  {l.note && <span>{l.note}</span>}
                </li>
              ))}
            </FooterColumn>
          ))}
        </nav>

        <div className="mt-6 md:mt-10">
          <FooterAvailability site={site} />
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-line-strong pt-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              Copyright © {new Date().getFullYear()} Chris Paynaganan · Chris Enterprise. All rights reserved.
            </span>
            <span className="flex items-center gap-2">
              <Link href="/privacy-policy" className={linkClass}>
                Privacy
              </Link>
              <span aria-hidden className="h-3 w-px bg-line-strong" />
              <Link href="/terms-and-conditions" className={linkClass}>
                Terms
              </Link>
            </span>
          </div>
          <span>{site.location}</span>
        </div>
      </div>
    </footer>
  );
}
