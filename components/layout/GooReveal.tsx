"use client";

import { useEffect, useId, useRef } from "react";

/**
 * The symbiote transition (Figma "Portfolio", frame "iPhone 14 & 15 Pro - 2"): a blob gathers at the
 * tapped icon, then limbs shoot out one at a time. Each one is a straight, tapered limb with a rounded
 * end; most strike an edge of the screen (or the tab bar) and stick there, spreading a little foot,
 * a couple stop short in mid-air. Then every limb thickens and the body swells, the gaps between them
 * close up, and the screen is black.
 *
 * How it's drawn: plain shapes (a circle for the body, a tapered quad + round end per limb, a circle
 * per foot), merged by a light goo filter: a small blur snapped back to a hard edge, which rounds the
 * joints into smooth fillets, like the design, without making the edge rough. One
 * requestAnimationFrame loop writes straight to the SVG, so React doesn't re-render while it plays.
 *
 * mode "grow": out of the origin until the screen is covered. mode "shrink": the reverse, back in.
 */

type Props = {
  x: number;
  y: number;
  color: string;
  mode?: "grow" | "shrink";
  /** The notch's box, so the body visibly pours out of it */
  anchor?: { x: number; y: number; width: number; height: number } | null;
  onDone?: () => void;
  /** Length of the grow in ms; letting go takes 60% of it */
  duration?: number;
};

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3); // a limb shoots out fast, then settles
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // the swell

// A small seeded random, so the creature is the same for the whole play
function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Limb = {
  tx: number; // where it's aiming
  ty: number;
  stop: number; // how much of the way it goes (1 = sticks to the edge)
  start: number; // when it leaves, 0–1 of the play
  root: number; // half-width at the body
  tip: number; // half-width (and end radius) at the far end
};

export function GooReveal({
  x,
  y,
  color,
  mode = "grow",
  anchor,
  onDone,
  duration = 1000,
}: Props) {
  const filterId = `symbiote-${useId().replace(/:/g, "")}`;
  const groupRef = useRef<SVGGElement>(null);
  const coreRef = useRef<SVGCircleElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  const w = typeof window === "undefined" ? 1440 : window.innerWidth;
  const h = typeof window === "undefined" ? 900 : window.innerHeight;
  const full = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 40;
  const big = Math.max(w, h);
  const random = rng(Math.round(w * 7 + h * 13 + x));

  // Where the limbs go: the far edges of the screen, away from the bar it starts in
  const downward = y < h / 2;
  const phone = w < 768;
  // On phones the far limbs strike the top of the tab bar, like the design
  const farY = downward ? (phone ? h - 88 : h) : 0;
  const scale = Math.min(w, 900) / 393; // everything is a bit bigger on bigger screens
  const bodyR = 52 * scale; // how big the blob gathers before the limbs leave
  const edgePoints: [number, number][] = [
    [0, downward ? h * (0.35 + random() * 0.2) : h * (0.45 + random() * 0.2)], // the near side wall
    [w * (0.15 + random() * 0.2), farY], // the far edge, left
    [w * (0.55 + random() * 0.2), farY], // the far edge, right
    [w, downward ? h * (0.55 + random() * 0.25) : h * (0.2 + random() * 0.25)], // the other wall
    [0, downward ? h * (0.75 + random() * 0.2) : h * (0.1 + random() * 0.2)], // low on the near wall
  ];
  const limbs: Limb[] = [
    ...edgePoints.map(([tx, ty]) => ({
      tx,
      ty,
      stop: 1,
      start: 0,
      root: 0,
      tip: 0,
    })),
    // two that stop short, hanging in mid-air with a rounded end (like the one in the design)
    {
      tx: w * 0.05,
      ty: downward ? h * 0.45 : h * 0.55,
      stop: 0.42 + random() * 0.12,
      start: 0,
      root: 0,
      tip: 0,
    },
    {
      tx: w * (0.6 + random() * 0.3),
      ty: downward ? h * 0.3 : h * 0.7,
      stop: 0.35 + random() * 0.15,
      start: 0,
      root: 0,
      tip: 0,
    },
  ];
  // Two limbs get a twin that runs close beside them: they fuse near the body and leave slits of
  // webbing along the way, like the long pair down the side in the design
  [2, 3].forEach((i) => {
    const l = limbs[i];
    const gap = (24 + random() * 20) * scale;
    const onFloor = l.ty === farY;
    limbs.push({
      ...l,
      tx: l.tx - (onFloor ? gap : 0),
      ty: l.ty - (onFloor ? 0 : gap),
    });
  });
  // One at a time, in no particular order
  const order = limbs.map((_, i) => i).sort(() => random() - 0.5);
  order.forEach((limbIndex, n) => {
    const limb = limbs[limbIndex];
    limb.start = 0.1 + n * (0.5 / limbs.length);
    limb.root = (17 + random() * 8) * scale;
    limb.tip = (5.5 + random() * 3) * scale;
  });

  useEffect(() => {
    const group = groupRef.current;
    const core = coreRef.current;
    if (!group || !core) return;
    const bodies = Array.from(
      group.querySelectorAll<SVGPathElement>("path[data-limb]"),
    );
    const ends = Array.from(
      group.querySelectorAll<SVGCircleElement>("circle[data-end]"),
    );
    const feet = Array.from(
      group.querySelectorAll<SVGCircleElement>("circle[data-foot]"),
    );
    const grow = mode === "grow";
    const length = grow ? duration : duration * 0.6; // slow to take hold, quicker to let go
    const start = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const raw = clamp((now - start) / length);
      const t = grow ? raw : 1 - raw; // letting go plays it backwards
      // After the last limb has stuck, everything thickens until the gaps close
      const swell = easeInOut(clamp((t - 0.62) / 0.38));
      const thicken = swell * big * 0.3;

      limbs.forEach((limb, i) => {
        const reach = easeOut(clamp((t - limb.start) / 0.22)) * limb.stop;
        const ex = x + (limb.tx - x) * reach;
        const ey = y + (limb.ty - y) * reach;
        const len = Math.hypot(ex - x, ey - y) || 1;
        // Unit normal to the limb, for its two sides
        const nx = -(ey - y) / len;
        const ny = (ex - x) / len;
        // It sprouts from the blob's edge, so the blob stays the heart of it
        const aim = Math.hypot(limb.tx - x, limb.ty - y) || 1;
        const ox = x + ((limb.tx - x) / aim) * bodyR * 0.55;
        const oy = y + ((limb.ty - y) / aim) * bodyR * 0.55;
        const r0 = reach > 0 ? limb.root + thicken : 0;
        const r1 = reach > 0 ? limb.tip + thicken * 0.8 : 0;
        bodies[i].setAttribute(
          "d",
          `M${(ox + nx * r0).toFixed(1)},${(oy + ny * r0).toFixed(1)}L${(ex + nx * r1).toFixed(1)},${(ey + ny * r1).toFixed(1)}L${(ex - nx * r1).toFixed(1)},${(ey - ny * r1).toFixed(1)}L${(ox - nx * r0).toFixed(1)},${(oy - ny * r0).toFixed(1)}Z`,
        );
        ends[i].setAttribute("cx", ex.toFixed(1));
        ends[i].setAttribute("cy", ey.toFixed(1));
        ends[i].setAttribute("r", r1.toFixed(1));
        // Where it strikes the edge it sticks, and spreads a small foot
        const stuck =
          limb.stop === 1 ? easeOut(clamp((t - limb.start - 0.2) / 0.12)) : 0;
        feet[i].setAttribute("cx", limb.tx.toFixed(1));
        feet[i].setAttribute("cy", limb.ty.toFixed(1));
        feet[i].setAttribute(
          "r",
          (stuck * limb.root * 1.6 + (stuck > 0 ? thicken * 0.9 : 0)).toFixed(
            1,
          ),
        );
      });
      // The body: gathers at the icon first, then floods the screen
      core.setAttribute(
        "r",
        (easeOut(clamp(t / 0.14)) * bodyR + swell * full).toFixed(1),
      );

      if (raw < 1) frame = requestAnimationFrame(draw);
      else done.current?.();
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
    // The creature is fixed for one play; re-running would restart it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 size-full"
      width={w}
      height={h}
    >
      <defs>
        <filter
          id={filterId}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          {/* A light blur, snapped back to a hard edge: smooth joints, clean outline */}
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -14"
          />
        </filter>
      </defs>
      {/* fill as a style, so CSS colour tokens (var(--color-…)) work */}
      <g ref={groupRef} filter={`url(#${filterId})`} style={{ fill: color }}>
        {anchor && (
          <rect
            x={anchor.x}
            y={anchor.y - 16}
            width={anchor.width}
            height={anchor.height + 16}
            rx={24}
          />
        )}
        <circle ref={coreRef} cx={x} cy={y} r={0} />
        {limbs.map((_, i) => (
          <g key={i}>
            <path data-limb d="" />
            <circle data-end cx={x} cy={y} r={0} />
            <circle data-foot cx={x} cy={y} r={0} />
          </g>
        ))}
      </g>
    </svg>
  );
}
