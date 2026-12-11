"use client";

import { darkStages } from "@/content/walls";
import { useSitePath } from "./useSitePath";

/**
 * The footer turns dark grey (see .footer-dark) on Chris for Business, to sit with the black page,
 * and under projects whose Story stage is dark (their screens are black: content/walls.ts).
 */
export function FooterTheme({ children }: { children: React.ReactNode }) {
  const path = useSitePath();
  const project = path.match(/^\/projects\/([^/]+)$/)?.[1];
  const dark = path.startsWith("/business") || (!!project && darkStages.has(project));
  return <div className={dark ? "footer-dark" : undefined}>{children}</div>;
}
