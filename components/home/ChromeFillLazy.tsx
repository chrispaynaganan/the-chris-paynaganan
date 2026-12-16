"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

const ChromeFill = dynamic(() => import("./ChromeFill"), { ssr: false });

// The WebGPU shader crashes Safari ("This page couldn't load"): first seen on iPhone, and on the
// Mac too now that Safari ships WebGPU. So it only runs on large screens with a mouse or trackpad,
// in browsers that aren't Safari and do have WebGPU. Everywhere else gets the panel's plain black.
const QUERY = "(min-width: 64rem) and (pointer: fine)";
// Safari, and every iPhone and iPad browser (all WebKit), report Apple as the vendor
const safe = () => !navigator.vendor.startsWith("Apple") && "gpu" in navigator;
const subscribe = (onChange: () => void) => {
  const list = window.matchMedia(QUERY);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

/** Loads the shader only in the browser, and only where it's safe to run. */
export function ChromeFillLazy({ className }: { className?: string }) {
  const desktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches && safe(),
    () => false,
  );
  return desktop ? <ChromeFill className={className} /> : null;
}
