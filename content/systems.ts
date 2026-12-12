/**
 * What the Systems page shows about each project's design system.
 *
 * Featured: the two projects with a published design system. Every value here is taken from the
 * system PDFs themselves (public/docs/*-design-system.pdf): tokens, typefaces, contents, page counts.
 * The covers in public/systems/ are page 1 of each PDF.
 *
 * More: projects without a written-up system yet. Their typefaces and colours were read from each
 * live site's code (computed styles and @theme colour tokens) in December 2026.
 */

export type Swatch = { name: string; hex: string };
export type Typeface = { name: string; role: string; font: FontKey };
/** Which loaded font to draw a typeface's sample in (app/(site)/systems/fonts.ts) */
export type FontKey = "georgia" | "ptMono" | "inter" | "stackSans" | "besley" | "urbanist" | "gochi" | "courier";

export type FeaturedSystem = {
  slug: string;
  line: string;
  edition: string;
  pages: number;
  dark: boolean;
  cover: { src: string; width: number; height: number };
  typefaces: Typeface[];
  swatches: Swatch[];
  shape: string;
  sections: string[];
};

export const featuredSystems: FeaturedSystem[] = [
  {
    slug: "oh-yvi",
    line: "Papered goodness, made into a system.",
    edition: "Version 1.0 · November 2026",
    pages: 14,
    dark: false,
    cover: { src: "/systems/oh-yvi-cover.webp", width: 1400, height: 875 },
    typefaces: [
      { name: "Georgia", role: "Headings, buttons, prices", font: "georgia" },
      { name: "PT Mono", role: "Body, labels, forms", font: "ptMono" },
    ],
    swatches: [
      { name: "brand", hex: "#49352B" },
      { name: "accent", hex: "#735646" },
      { name: "tan", hex: "#B8A194" },
      { name: "ink", hex: "#292522" },
      { name: "surface", hex: "#F8F7F6" },
      { name: "promo", hex: "#C3452D" },
    ],
    shape: "Soft, rounded paper corners. Buttons and pills are always fully round.",
    sections: ["Principles", "Colour", "Typography", "Spacing, radius and elevation", "Layout and breakpoints", "Components", "Iconography", "Patterns", "Motion", "Voice and naming"],
  },
  {
    slug: "hustle-and-muscle",
    line: "Black ground, white type, one hot orange.",
    edition: "Built from the codebase · 20 November 2026",
    pages: 146,
    dark: true,
    cover: { src: "/systems/hustle-and-muscle-cover.webp", width: 1400, height: 990 },
    typefaces: [{ name: "Inter", role: "Everything, at -0.03em (SF Pro on Apple devices)", font: "inter" }],
    swatches: [
      { name: "brand", hex: "#FE4203" },
      { name: "black", hex: "#000000" },
      { name: "surface", hex: "#1E1E1E" },
      { name: "field", hex: "#2D2D2D" },
      { name: "ash", hex: "#9A9A9A" },
      { name: "white", hex: "#FFFFFF" },
    ],
    shape: "Square everywhere, with chamfered cards. Round only for people and dots.",
    sections: ["Overview", "Layout", "Spacing reference", "Responsive", "Iconography", "Imagery", "Motion", "States and accessibility", "Tokens", "Assets", "36 components"],
  },
];

export type MoreSystem = { slug: string; typefaces: Typeface[]; swatches: Swatch[] };

export const moreSystems: MoreSystem[] = [
  {
    slug: "resonate",
    typefaces: [{ name: "Stack Sans Headline", role: "Everything", font: "stackSans" }],
    swatches: [
      { name: "ink", hex: "#161513" },
      { name: "muted", hex: "#6B6862" },
      { name: "gold", hex: "#B48F19" },
      { name: "gold deep", hex: "#685515" },
      { name: "surface", hex: "#F4F3F0" },
      { name: "paper", hex: "#FCFCFB" },
    ],
  },
  {
    slug: "the-brahmans-journal",
    typefaces: [{ name: "Besley", role: "Every story", font: "besley" }],
    swatches: [
      { name: "maroon", hex: "#7B2626" },
      { name: "ink", hex: "#151515" },
      { name: "body", hex: "#3C3C3C" },
      { name: "muted", hex: "#767676" },
      { name: "panel", hex: "#F6F6F6" },
      { name: "rule", hex: "#E3E3E3" },
    ],
  },
  {
    slug: "sailswipe",
    typefaces: [{ name: "Urbanist", role: "Everything", font: "urbanist" }],
    swatches: [
      { name: "p-900", hex: "#052338" },
      { name: "p-700", hex: "#004A7C" },
      { name: "p-500", hex: "#3881C0" },
      { name: "p-100", hex: "#EFF9FF" },
      { name: "ink", hex: "#1B1B1B" },
      { name: "n-200", hex: "#F1F1F1" },
    ],
  },
  {
    slug: "boses-filipina",
    typefaces: [
      { name: "Gochi Hand", role: "Headings", font: "gochi" },
      { name: "Courier Prime", role: "Body", font: "courier" },
    ],
    swatches: [
      { name: "desk", hex: "#1C1917" },
      { name: "chalk", hex: "#F2EADC" },
      { name: "kraft", hex: "#C9A47C" },
      { name: "blush", hex: "#F3B5B5" },
      { name: "butter", hex: "#F6E27F" },
      { name: "pink", hex: "#EF5F97" },
    ],
  },
];
