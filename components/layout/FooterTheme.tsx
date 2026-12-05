"use client";

import { useSitePath } from "./useSitePath";

/** On Chris for Business the footer turns dark grey to sit with the black page (see .footer-dark). */
export function FooterTheme({ children }: { children: React.ReactNode }) {
  const dark = useSitePath().startsWith("/business");
  return <div className={dark ? "footer-dark" : undefined}>{children}</div>;
}
