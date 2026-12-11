"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Folder } from "lucide-react";
import { cn } from "@/lib/cn";
import GradualBlur from "@/components/reactbits/GradualBlur";
import { useSiteSwitch } from "./SiteSwitch";
import { useSitePath } from "./useSitePath";

const items = [
  { value: "projects", label: "Projects", href: "/" },
  { value: "gallery", label: "Gallery", href: "/gallery" },
  { value: "about", label: "About Me", href: "/about" },
  { value: "process", label: "Process", href: "/business#process" },
];

function current(pathname: string) {
  if (pathname.startsWith("/gallery")) return "gallery";
  if (pathname.startsWith("/about") || pathname.startsWith("/contact"))
    return "about";
  if (pathname === "/") return "projects";
  return null;
}

/**
 * Phones: a black tab bar and the briefcase at the bottom (Figma "Portfolio" navbar).
 * The lighter pill slides to the current tab with a spring. Project pages show their own bottom bar instead.
 */
export function MobileTabBar() {
  const pathname = useSitePath();
  const { dark, href, switchSite, prefetch } = useSiteSwitch();
  const reduce = useReducedMotion();
  if (pathname.startsWith("/projects")) return null;
  const on = current(pathname);

  return (
    <>
      {/* Scroll edge effect under the bar, reaching 10px past it */}
      <GradualBlur
        target="page"
        position="bottom"
        height="calc(env(safe-area-inset-bottom) + 4.625rem)"
        zIndex={39}
        className="md:hidden"
      />
      <div
        style={{ viewTransitionName: "tab-bar" }}
        className="safe-bottom-4 fixed inset-x-4 z-40 flex items-center gap-3.5 md:hidden"
      >
        <nav
          aria-label="Main"
          className="bg-notch text-paper grid h-12 flex-1 grid-cols-4 rounded-full p-0.5"
        >
          {items.map((it) => (
            <Link
              key={it.value}
              href={it.href}
              aria-current={on === it.value ? "page" : undefined}
              className={cn(
                "relative flex items-center justify-center rounded-full text-xs whitespace-nowrap",
                on === it.value ? "font-medium" : "font-light",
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
                  className="bg-notch-raised absolute inset-0 rounded-full"
                />
              )}
              <span className="relative">{it.label}</span>
            </Link>
          ))}
        </nav>
        <Link
          href={href}
          prefetch={false}
          onPointerEnter={prefetch}
          onTouchStart={prefetch}
          onFocus={prefetch}
          onClick={switchSite}
          aria-label={dark ? "Back to the portfolio" : "Chris for Business"}
          className="bg-notch flex size-12 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-95"
        >
          {dark ? (
            <Folder
              aria-hidden
              className="text-paper size-6"
              strokeWidth={1.5}
            />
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
      </div>
    </>
  );
}
