"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

const ChromeFill = dynamic(() => import("./ChromeFill"), { ssr: false });

// The WebGPU shader crashes Safari on iPhone ("This page couldn't load"), so it only runs
// on large screens with a mouse or trackpad. Phones and tablets get the panel's plain black.
const QUERY = "(min-width: 64rem) and (pointer: fine)";
const subscribe = (onChange: () => void) => {
  const list = window.matchMedia(QUERY);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

/** Loads the shader only in the browser, and only where it's safe to run. */
export function ChromeFillLazy({ className }: { className?: string }) {
  const desktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  return desktop ? <ChromeFill className={className} /> : null;
}
