import Link from "next/link";
import type { SiteContent } from "@/types/content";

const link = "text-ink underline underline-offset-2 transition-colors duration-150 hover:decoration-2";

/** The footer's one sentence about availability, where apple.com puts "More ways to shop". */
export function FooterAvailability({ site }: { site: SiteContent }) {
  const from = site.home?.availableFrom?.trim();
  return (
    <p className="flex flex-wrap items-center gap-x-1 gap-y-1">
      <span className="mr-1 flex items-center gap-2 font-semibold text-ink">
        <span aria-hidden className="glow-dot">
          <span />
        </span>
        Open for new projects{from ? ` from ${from}` : ""}.
      </span>
      <span>Hiring for a product role or need a website or app built?</span>
      <span>
        <Link href="/contact" className={link}>
          Let’s talk
        </Link>{" "}
        or{" "}
        <a href={site.calendlyUrl} target="_blank" rel="noopener" className={link}>
          book a virtual coffee
        </a>
        .
      </span>
      {site.resumeUrl && (
        <span>
          Or{" "}
          <a href={site.resumeUrl} target="_blank" rel="noopener" className={link}>
            read my résumé (PDF)
          </a>
          .
        </span>
      )}
    </p>
  );
}
