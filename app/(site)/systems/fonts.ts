import { Besley, Courier_Prime, Gochi_Hand, Inter, PT_Mono, Stack_Sans_Headline, Urbanist } from "next/font/google";
import type { FontKey } from "@/content/systems";

// Each project's own typefaces, for the samples on the Systems page only. Not preloaded: a browser
// fetches a face only when its sample is on screen, and only the Latin letters.
const ptMono = PT_Mono({ subsets: ["latin"], display: "swap", preload: false, weight: "400" });
const inter = Inter({ subsets: ["latin"], display: "swap", preload: false, weight: "500" });
const stackSans = Stack_Sans_Headline({ subsets: ["latin"], display: "swap", preload: false, weight: "400" });
const besley = Besley({ subsets: ["latin"], display: "swap", preload: false, weight: "400" });
const urbanist = Urbanist({ subsets: ["latin"], display: "swap", preload: false, weight: "500" });
const gochi = Gochi_Hand({ subsets: ["latin"], display: "swap", preload: false, weight: "400" });
const courier = Courier_Prime({ subsets: ["latin"], display: "swap", preload: false, weight: "400" });

/** The class that sets a project's typeface. Georgia is a system font, so it's set directly. */
export const fontClass: Record<FontKey, string> = {
  georgia: "font-georgia",
  ptMono: ptMono.className,
  inter: `${inter.className} tracking-tight`,
  stackSans: stackSans.className,
  besley: besley.className,
  urbanist: urbanist.className,
  gochi: gochi.className,
  courier: courier.className,
};
