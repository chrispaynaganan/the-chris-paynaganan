"use client";

import { useLayoutEffect, useRef, useState } from "react";

/*
 * Tablets and phones: holds the Story view's drifting wall from the very top of the page (under the
 * navbar's gradual blur) down to the bottom of the Story view, edge to edge, behind the menus and the
 * chapter. It measures how far its parent sits from the top of the page and reaches up that far.
 */
export function TouchWall({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [reach, setReach] = useState(0);

  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const measure = () => setReach(parent.getBoundingClientRect().top + window.scrollY);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ top: -reach }} className="fade-bottom absolute bottom-0 left-1/2 z-0 w-screen -translate-x-1/2 overflow-hidden">
      {/* Its own flat layer: otherwise Chrome can draw the wall's 3D tiles over the veil below */}
      <div className="isolate size-full transform-gpu">{children}</div>
      {/* A white veil over the wall, so the menus and the chapter read clearly on top of it
          (a tap still reaches the tiles underneath) */}
      <div aria-hidden className="bg-paper/65 pointer-events-none absolute inset-0" />
    </div>
  );
}
