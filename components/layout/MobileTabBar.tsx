"use client";

import Link from "next/link";
import { Folder, FolderOpen, Images, UserRound, Workflow } from "lucide-react";
import { LazyGlassSurface, LazyTabBar } from "@/components/ui/LazyGlass";
import { useSiteSwitch } from "./SiteSwitch";
import { useSitePath } from "./useSitePath";

const icon = "size-6";
const items = [
  {
    value: "projects",
    label: "Projects",
    href: "/",
    icon: <FolderOpen className={icon} strokeWidth={1.5} />,
  },
  {
    value: "gallery",
    label: "Gallery",
    href: "/gallery",
    icon: <Images className={icon} strokeWidth={1.5} />,
  },
  {
    value: "about",
    label: "About Me",
    href: "/about",
    icon: <UserRound className={icon} strokeWidth={1.5} />,
  },
  {
    value: "process",
    label: "Process",
    href: "/business#process",
    icon: <Workflow className={icon} strokeWidth={1.5} />,
  },
];

function current(pathname: string) {
  if (pathname.startsWith("/gallery")) return "gallery";
  if (pathname.startsWith("/about") || pathname.startsWith("/contact"))
    return "about";
  if (pathname === "/") return "projects";
  return null;
}

/**
 * Phones: an iOS 26 Liquid Glass tab bar (icon over label) and the briefcase at the bottom.
 * In Chromium (Android Chrome, desktop Chrome/Edge) the glass refracts the page scrolling under it
 * through an SVG displacement backdrop-filter; WebKit (every iPhone browser) can't run SVG filters
 * in backdrop-filter, so there it falls back to blur + saturation with the same rim and lens.
 * Corners are squircles: corner-shape where supported, a clip-path shape() elsewhere (globals.css).
 * Project pages show their own bottom bar instead.
 */
export function MobileTabBar() {
  const pathname = useSitePath();
  const { dark, href, switchSite, prefetch } = useSiteSwitch();
  if (pathname.startsWith("/projects")) return null;

  return (
    <div
      style={{ viewTransitionName: "tab-bar" }}
      className="mobile-tab-bar safe-bottom-4 fixed inset-x-4 z-40 flex items-center gap-3 md:hidden"
    >
      <LazyTabBar
        aria-label="Main"
        items={items}
        value={current(pathname)}
        link={Link}
      />
      <LazyGlassSurface className="tab-bar-button size-15 shrink-0">
        <Link
          href={href}
          prefetch={false}
          onPointerEnter={prefetch}
          onTouchStart={prefetch}
          onFocus={prefetch}
          onClick={switchSite}
          aria-label={dark ? "Back to the portfolio" : "Chris for Business"}
          className="relative flex size-full items-center justify-center transition-transform duration-150 ease-out active:scale-95"
        >
          {dark ? (
            <Folder aria-hidden className="size-6" strokeWidth={1.5} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- icon from the design
            <img
              src="/icons/notch/briefcase-24.svg"
              alt=""
              aria-hidden
              width={24}
              height={20}
            />
          )}
        </Link>
      </LazyGlassSurface>
    </div>
  );
}
