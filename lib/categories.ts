/**
 * The home page's category row, each with its 3D illustration (public/categories).
 * A project belongs to a category when it carries one of its stamps or tags,
 * or its type line mentions one of its words. Categories with no project yet show an empty state.
 */
export type CategoryProject = { tags: string[]; stamps: string[]; kind: string; category: string };

export const categories = [
  { id: "all", label: "All", image: "/categories/all.webp" },
  { id: "saas", label: "SaaS", image: "/categories/saas.webp", stamps: ["saas"], tags: ["saas"] },
  { id: "health", label: "Healthcare", image: "/categories/healthcare.webp", stamps: ["healthcare"], tags: ["health"] },
  { id: "portfolio", label: "Portfolios", image: "/categories/portfolios.webp", stamps: ["creative"], tags: ["portfolio"] },
  { id: "market", label: "Marketplaces", image: "/categories/marketplaces.webp", stamps: ["marketplace", "ecommerce"], tags: ["market"] },
  { id: "accounting", label: "Accounting", image: "/categories/accounting.webp", stamps: ["accounting"] },
  { id: "law", label: "Law Firms", image: "/categories/law.webp", stamps: ["law"], words: ["law firm", "legal"] },
  { id: "education", label: "Education", image: "/categories/education.webp", stamps: ["education"] },
  { id: "journalism", label: "Journalism", image: "/categories/journalism.webp", stamps: ["journalism"], words: ["publication", "journal", "news"] },
  { id: "fitness", label: "Fitness", image: "/categories/fitness.webp", stamps: ["fitness"], words: ["gym"] },
] as const satisfies readonly {
  id: string;
  label: string;
  image: string;
  stamps?: readonly string[];
  tags?: readonly string[];
  words?: readonly string[];
}[];

export type CategoryId = (typeof categories)[number]["id"];

export function inCategory(p: CategoryProject, id: string) {
  if (id === "all") return true;
  const c = categories.find((x) => x.id === id) as
    | { stamps?: readonly string[]; tags?: readonly string[]; words?: readonly string[] }
    | undefined;
  if (!c) return false;
  const text = `${p.kind} ${p.category}`.toLowerCase();
  return (
    !!c.stamps?.some((s) => p.stamps.includes(s)) ||
    !!c.tags?.some((t) => p.tags.includes(t)) ||
    !!c.words?.some((w) => text.includes(w))
  );
}

/** Web, mobile, or both ("Hybrid"), read from the project's platform line. */
export type PlatformKind = "web" | "mobile" | "hybrid";
export function platformOf(platform: string): PlatformKind {
  const web = /web|dashboard|site/i.test(platform);
  const mobile = /mobile|ios|android|app\b/i.test(platform);
  return web && mobile ? "hybrid" : mobile ? "mobile" : "web";
}
