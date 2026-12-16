"use client";

import type { ReactNode } from "react";
import GlassSurface from "@/components/reactbits/GlassSurface";
import { cn } from "@/lib/cn";

/**
 * The phone nav's liquid glass (React Bits GlassSurface): a capsule or circle that bends the page
 * scrolling under it at its edges, in every browser. Chromium bends it with an SVG backdrop filter;
 * Safari and Firefox bend a live copy of the page behind it instead.
 * Clear with a light frost on the portfolio, black on Chris for Business.
 */
export function NavGlass({
  dark,
  width,
  height,
  className,
  children,
}: {
  dark: boolean;
  width: number | string;
  height: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <GlassSurface
      width={width}
      height={height}
      borderRadius={height / 2}
      distortionScale={-140}
      redOffset={0}
      greenOffset={6}
      blueOffset={12}
      borderWidth={0.25}
      blur={11}
      displace={0.5}
      brightness={50}
      opacity={0.93}
      saturation={1.4}
      backgroundOpacity={dark ? 0.5 : 0.06}
      className={cn(
        "nav-glass",
        dark ? "glass-scheme-dark text-paper" : "glass-scheme-light text-ink",
        className,
      )}
    >
      {children}
    </GlassSurface>
  );
}
