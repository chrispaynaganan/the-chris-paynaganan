import Link from "next/link";
import { Check } from "lucide-react";
import type { PassportStamp, Project, SiteContent } from "@/types/content";
import { collectReviews } from "@/components/home/Reviews";
import { CountUp } from "@/components/motion/CountUp";
import { HostPhoto } from "@/components/layout/HostPhoto";
import { LiveDot } from "@/components/ui/LiveDot";
import { buttonClass } from "@/components/ui/button";

type Stat = { value: string; label: string; count?: boolean };

/** "1 day" from "Replies personally, within 1 business day" */
function replyTime(text: string) {
  const m = text.match(/within (\d+) (business )?(day|hour)s?/i);
  return m ? `${m[1]} ${m[3].toLowerCase()}${m[1] === "1" ? "" : "s"}` : null;
}

/**
 * The About page's host card, like an Airbnb host profile: who, how much, whether he's free,
 * and one way to reach him. Every figure is counted from the site's own content.
 */
export function HostCard({ site, projects, passport }: { site: SiteContent; projects: Project[]; passport: PassportStamp[] }) {
  const live = projects.filter((p) => p.status === "live").length;
  const uxSince = Math.min(...projects.map((p) => p.year));
  const designingSince = site.home?.designingSince ?? uxSince;
  const industries = passport.filter((s) => s.earned).length;
  const mobile = projects.filter((p) => p.tags.includes("mobile")).length;
  const reviews = collectReviews(projects, site).length;
  const reply = replyTime(site.replyTime);
  const linkedIn = site.socials.find((s) => s.label === "LinkedIn")?.url;

  const main: Stat[] = [
    { value: String(projects.length), label: "Projects", count: true },
    { value: String(live), label: "Shipped & live", count: true },
    { value: String(industries), label: "Industries", count: true },
    { value: String(designingSince), label: "Designing since" },
  ];
  const quick: Stat[] = [
    ...(designingSince !== uxSince ? [{ value: String(uxSince), label: "UX since" }] : []),
    ...(mobile ? [{ value: String(mobile), label: mobile === 1 ? "Mobile app" : "Mobile apps", count: true }] : []),
    ...(reviews ? [{ value: String(reviews), label: reviews === 1 ? "Review" : "Reviews", count: true }] : []),
    ...(reply ? [{ value: reply, label: "Reply time" }] : []),
  ];

  const confirmed = [
    { label: "Email address", href: `mailto:${site.email}` },
    ...(linkedIn ? [{ label: "LinkedIn profile", href: linkedIn, external: true }] : []),
    { label: `${live} live sites`, href: "/?shipped=1#results", internal: true },
    ...(site.resumeUrl ? [{ label: "Résumé (PDF)", href: site.resumeUrl, external: true }] : []),
  ];
  const linkClass = "underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:decoration-ink";

  return (
    <>
      <div className="flex animate-fade-up flex-col gap-6 rounded-panel bg-paper p-7 shadow-float">
        <div className="grid grid-cols-2 items-center gap-4">
          <div className="flex flex-col items-center gap-2 text-center">
            <HostPhoto src={site.photoUrl} name={site.name} className="size-26" />
            <span className="text-2xl font-semibold tracking-tight">Chris</span>
            <span className="text-xs font-medium">{site.role}</span>
          </div>
          <dl className="flex flex-col">
            {main.map((s, i) => (
              <div key={s.label} className={i < main.length - 1 ? "flex flex-col-reverse border-b border-line-strong py-2.5" : "flex flex-col-reverse pt-2.5"}>
                <dt className="text-xs font-medium">{s.label}</dt>
                <dd className="text-xl font-semibold">{s.count ? <CountUp value={s.value} duration={0.8} /> : s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Availability, where Airbnb shows "Superhost" */}
        <div className="flex flex-col gap-1 rounded-card bg-surface px-4 py-3">
          <span className="flex items-center gap-2 text-sm font-medium">
            <LiveDot />
            Open to work{site.home?.availableFrom ? ` from ${site.home.availableFrom}` : ""}
          </span>
          <span className="text-xs text-muted">Product roles and freelance projects · Batangas, PH · remote-friendly</span>
        </div>

        {quick.length > 0 && (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            {quick.map((s) => (
              <div key={s.label} className="flex flex-col-reverse border-t border-line pt-2.5">
                <dt className="text-xs text-muted">{s.label}</dt>
                <dd className="font-semibold">{s.count ? <CountUp value={s.value} duration={0.8} /> : s.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="flex flex-col items-center gap-3">
          <Link href="/contact" className={buttonClass("primary", "w-full hover:-translate-y-px hover:shadow-float")}>
            Let&apos;s talk
          </Link>
          {site.resumeUrl && (
            <a href={site.resumeUrl} target="_blank" rel="noopener" className="link-grow text-sm font-medium">
              View résumé
            </a>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-card border border-line-strong p-6">
        <h2 className="text-lg font-semibold">Chris’s confirmed information</h2>
        <ul className="flex flex-col gap-3">
          {confirmed.map((c) => (
            <li key={c.label} className="flex items-center gap-2.5">
              <Check aria-hidden className="size-4.5 shrink-0 stroke-3 text-ok" />
              {c.internal ? (
                <Link href={c.href} className={linkClass}>
                  {c.label}
                </Link>
              ) : (
                <a href={c.href} target={c.external ? "_blank" : undefined} rel={c.external ? "noopener" : undefined} className={linkClass}>
                  {c.label}
                  {c.external && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              )}
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted">Each one opens, so you can check it yourself.</p>
      </div>
    </>
  );
}
