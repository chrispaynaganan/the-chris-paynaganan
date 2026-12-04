import Link from "next/link";
import type { SiteContent } from "@/types/content";
import { Reveal } from "@/components/motion/Reveal";
import { LiveDot } from "@/components/ui/LiveDot";
import { buttonClass } from "@/components/ui/button";

/** A booking-style card: when Chris is free, and two ways to start. */
export function Availability({ site }: { site: SiteContent }) {
  const from = site.home?.availableFrom?.trim();
  return (
    <Reveal y={16} duration={0.5} className="flex justify-center">
      <section
        aria-labelledby="availability"
        className="rounded-panel border-line-strong bg-paper shadow-float flex w-full max-w-lg flex-col gap-4 border p-6 md:p-8"
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          <LiveDot />
          Availability
        </span>
        <h2 id="availability" className="text-2xl font-semibold tracking-tight">
          Open for new projects{from ? ` from ${from}` : ""}
        </h2>
        <p className="text-muted">
          Hiring for a product role or need a website or app built? Let’s talk.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/contact"
            className={buttonClass(
              "primary",
              "hover:shadow-float hover:-translate-y-px",
            )}
          >
            Let&apos;s talk
          </Link>
          <a
            href={site.calendlyUrl}
            target="_blank"
            rel="noopener"
            className={buttonClass("secondary")}
          >
            Book a virtual coffee
          </a>
        </div>
      </section>
    </Reveal>
  );
}
