"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Folder, FolderOpen, Images, UserRound, Workflow } from "lucide-react";
import { cn } from "@/lib/cn";
import { NavGlass } from "./NavGlass";
import { useSiteSwitch } from "./SiteSwitch";
import { useSitePath } from "./useSitePath";

const icon = "size-6";
const items = [
  {
    value: "projects",
    label: "Projects",
    href: "/",
    icon: <FolderOpen aria-hidden className={icon} strokeWidth={1.5} />,
  },
  {
    value: "gallery",
    label: "Gallery",
    href: "/gallery",
    icon: <Images aria-hidden className={icon} strokeWidth={1.5} />,
  },
  {
    value: "about",
    label: "About Me",
    href: "/about",
    icon: <UserRound aria-hidden className={icon} strokeWidth={1.5} />,
  },
  {
    value: "process",
    label: "Process",
    href: "/business#process",
    icon: <Workflow aria-hidden className={icon} strokeWidth={1.5} />,
  },
];

function current(pathname: string) {
  if (pathname.startsWith("/gallery")) return "gallery";
  if (pathname.startsWith("/about") || pathname.startsWith("/contact"))
    return "about";
  if (pathname === "/") return "projects";
  return null;
}

/** Bar and button height: iOS 26's tab bar */
const H = 60;

/**
 * Phones: a liquid glass tab bar (icon over label) and the briefcase at the bottom, both
 * React Bits GlassSurface (NavGlass), so the page refracts at their edges as it scrolls under them.
 * The selection pill slides to the current tab with a spring. Project pages show their own bottom bar.
 */
export function MobileTabBar() {
  const pathname = useSitePath();
  const { dark, href, switchSite, prefetch } = useSiteSwitch();
  const reduce = useReducedMotion();
  if (pathname.startsWith("/projects")) return null;
  const on = current(pathname);

  return (
    <div
      // Named for page transitions only while one runs (vt-tab-bar in globals.css): a standing
      // view-transition-name cuts the glass off from the page behind it, so nothing refracts
      className="vt-tab-bar safe-bottom-4 fixed inset-x-4 z-40 flex items-center gap-3 md:hidden"
    >
      <div className="min-w-0 flex-1">
        <NavGlass dark={dark} width="100%" height={H}>
          <nav aria-label="Main" className="grid size-full grid-cols-4 p-1">
            {items.map((it) => (
              <Link
                key={it.value}
                href={it.href}
                aria-current={on === it.value ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-0.5 rounded-full text-xs whitespace-nowrap transition-transform duration-150 ease-out active:scale-95",
                  on === it.value ? "font-medium" : "font-normal",
                )}
              >
                {on === it.value && (
                  <motion.span
                    layoutId="tab-pill"
                    aria-hidden
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { type: "spring", duration: 0.45, bounce: 0.2 }
                    }
                    className={cn(
                      "absolute inset-0 rounded-full",
                      dark ? "bg-paper/15" : "bg-ink/8",
                    )}
                  />
                )}
                <span className="relative">{it.icon}</span>
                <span className="relative">{it.label}</span>
              </Link>
            ))}
          </nav>
        </NavGlass>
      </div>
      <NavGlass dark={dark} width={H} height={H} className="shrink-0">
        <Link
          href={href}
          prefetch={false}
          onPointerEnter={prefetch}
          onTouchStart={prefetch}
          onFocus={prefetch}
          onClick={switchSite}
          aria-label={dark ? "Back to the portfolio" : "Chris for Business"}
          className="flex size-full items-center justify-center rounded-full transition-transform duration-150 ease-out active:scale-95"
        >
          {dark ? (
            <Folder aria-hidden className="size-6" strokeWidth={1.5} />
          ) : (
            // The design's briefcase, drawn in the label colour (the file itself is white)
            <span
              aria-hidden
              className="h-5 w-6 bg-current"
              style={{
                mask: "url(/icons/notch/briefcase-24.svg) center / contain no-repeat",
                WebkitMask:
                  "url(/icons/notch/briefcase-24.svg) center / contain no-repeat",
              }}
            />
          )}
        </Link>
      </NavGlass>
    </div>
  );
}
