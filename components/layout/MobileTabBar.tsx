"use client";

import Link from "next/link";
import { LazyTabBar } from "@/components/ui/LazyGlass";
import { Images, Search, User } from "lucide-react";
import { useSitePath } from "./useSitePath";

const items = [
  { value: "projects", label: "Projects", href: "/", icon: <Search aria-hidden className="size-5" /> },
  { value: "gallery", label: "Gallery", href: "/gallery", icon: <Images aria-hidden className="size-5" /> },
  { value: "about", label: "About", href: "/about", icon: <User aria-hidden className="size-5" /> },
];

function current(pathname: string) {
  if (pathname.startsWith("/gallery")) return "gallery";
  if (pathname.startsWith("/about") || pathname.startsWith("/contact")) return "about";
  if (pathname === "/") return "projects";
  return null;
}

/** Floating liquid-glass tab bar on phones, like a travel app. Project pages show their own bottom bar instead. */
export function MobileTabBar() {
  const pathname = useSitePath();
  if (pathname.startsWith("/projects")) return null;
  return (
    // Hidden on short screens (iPhone Duo outer display, phones sideways): the header keeps the same
    // destinations (logo = Projects, menu = Gallery and About), so nothing is lost and the page gets the room.
    <div style={{ viewTransitionName: "tab-bar" }} className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:hidden short:hidden">
      <LazyTabBar aria-label="Main" items={items} value={current(pathname)} link={Link} />
    </div>
  );
}
