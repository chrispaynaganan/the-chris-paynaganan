"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";

/*
 * glisse's liquid glass measures each control and paints its lens maps on the main thread, which
 * is the single heaviest script on a phone while the page loads. These stand-ins render the exact
 * markup glisse renders (its stylesheet is loaded globally, so they look the same, minus the lens),
 * and swap in the real controls the first time the visitor touches, scrolls or types. By then the
 * page has loaded, so the glass costs nothing up front.
 */

type Glisse = typeof import("glisse");

let loaded: Glisse | null = null;
let loading: Promise<Glisse> | null = null;
const listeners = new Set<() => void>();
const EVENTS = ["pointerdown", "touchstart", "keydown", "wheel", "scroll"] as const;

function load() {
  loading ??= import("glisse").then((m) => {
    loaded = m;
    listeners.forEach((changed) => changed());
    return m;
  });
  return loading;
}

function onFirstInteraction() {
  EVENTS.forEach((e) => window.removeEventListener(e, onFirstInteraction, true));
  load();
}

function subscribe(changed: () => void) {
  listeners.add(changed);
  if (!loading) EVENTS.forEach((e) => window.addEventListener(e, onFirstInteraction, { capture: true, passive: true }));
  return () => {
    listeners.delete(changed);
  };
}

/** The glisse module, once the visitor has interacted with the page; null until then. */
function useGlisse() {
  return useSyncExternalStore(
    subscribe,
    () => loaded,
    () => null,
  );
}

/**
 * Keeps the stand-in on screen while a finger or mouse button is down on it, so a tap that starts
 * on the stand-in also ends on it (swapping it out mid-tap would lose the click).
 */
function useHold() {
  const [held, setHeld] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const release = () => {
    if (timer.current) clearTimeout(timer.current);
    setHeld(false);
  };
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  return {
    held,
    release,
    handlers: {
      onPointerDown: () => {
        setHeld(true);
        // a drag or a long press never sends a click
        timer.current = setTimeout(() => setHeld(false), 1500);
      },
      onPointerCancel: release,
      onClickCapture: release,
    },
  };
}

type TabBarProps = ComponentProps<Glisse["TabBar"]>;
type TabItem = { value: string; label: ReactNode; href?: string; icon?: ReactNode };

/** glisse's TabBar, as plain markup until the glass loads. Link-style items only (what the site uses). */
export function LazyTabBar(props: TabBarProps) {
  const mod = useGlisse();
  const { held, handlers } = useHold();
  if (mod && !held) return <mod.TabBar {...props} />;

  const { items, value, link: Link = "a", "aria-label": label } = props as TabBarProps & { items: TabItem[]; link?: React.ElementType };
  const selected = items.findIndex((item) => item.value === value);
  const icons = items.some((item) => item.icon !== undefined);
  const content = (item: TabItem) =>
    item.icon === undefined ? (
      <span className="lg-tab-text">{item.label}</span>
    ) : (
      <>
        <span className="lg-tab-icon" aria-hidden>
          {item.icon}
        </span>
        <span className="lg-tab-label">{item.label}</span>
      </>
    );
  return (
    <div
      {...handlers}
      role="navigation"
      aria-label={label}
      data-icons={icons ? "" : undefined}
      className="lg-tab-bar"
      style={{ "--lg-index": Math.max(selected, 0), "--lg-tabs": items.length } as React.CSSProperties}
    >
      <span className="lg-glass lg-tab-bar-glass" aria-hidden />
      <span className="lg-tab-labels" role="none">
        {items.map((item, index) => (
          <Link
            key={item.value}
            href={item.href}
            className="lg-tab"
            data-selected={index === selected ? "" : undefined}
            aria-current={index === selected ? "page" : undefined}
            draggable={false}
          >
            <span className="lg-tab-face">{content(item)}</span>
          </Link>
        ))}
      </span>
      <span className="lg-tab-labels lg-tab-lensed" aria-hidden>
        {items.map((item, index) => (
          <span key={item.value} className="lg-tab-copy" data-selected={index === selected ? "" : undefined}>
            {content(item)}
          </span>
        ))}
      </span>
      <span className="lg-tab-tint" aria-hidden>
        <span className="lg-tab-row">
          {items.map((item) => (
            <span key={item.value} className="lg-tab-copy">
              {content(item)}
            </span>
          ))}
        </span>
      </span>
      <span className="lg-glass lg-tab-lens" aria-hidden />
    </div>
  );
}

type MenuProps = ComponentProps<Glisse["Menu"]>;

/** glisse's Menu, as its plain trigger button until the glass loads. A tap before then opens it once it's in. */
export function LazyMenu(props: MenuProps) {
  const mod = useGlisse();
  const { held, handlers } = useHold();
  const wrap = useRef<HTMLDivElement>(null);
  const openWhenReady = useRef(false);
  const real = !!mod && !held;

  useEffect(() => {
    if (!real || !openWhenReady.current) return;
    openWhenReady.current = false;
    wrap.current?.querySelector<HTMLButtonElement>(".lg-menu > button")?.click();
  }, [real]);

  if (real) {
    return (
      <div ref={wrap} className="contents">
        <mod.Menu {...props} />
      </div>
    );
  }
  return (
    <div ref={wrap} className="contents">
      <div className="lg-menu">
        <button
          type="button"
          className="lg-glass lg-button"
          data-icon="only"
          aria-label={props["aria-label"]}
          aria-haspopup="menu"
          aria-expanded={false}
          {...handlers}
          onClick={() => {
            openWhenReady.current = true;
            load();
          }}
        >
          {props.icon}
        </button>
      </div>
    </div>
  );
}

type GlassProps = ComponentProps<Glisse["Glass"]>;

/**
 * glisse's Glass (a plain glass surface that bends what's behind it in Chromium), as the same
 * markup without the lens until the glass loads.
 */
export function LazyGlassSurface({ className, children, ...props }: GlassProps) {
  const mod = useGlisse();
  const { held, handlers } = useHold();
  if (mod && !held)
    return (
      <mod.Glass className={className} {...props}>
        {children}
      </mod.Glass>
    );
  return (
    <div {...props} {...handlers} className={["lg-glass", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}
