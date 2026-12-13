import type { Metadata } from "next";
import { Livvic } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
// The liquid-glass components inject their CSS with JavaScript; loading it here too
// means the mobile tab bar is styled from the first paint (no layout shift).
import "glisse/styles.css";
import "./globals.css";
import { SEO_DESCRIPTION, SEO_TITLE, SITE_URL } from "@/lib/seo";

const livvic = Livvic({
  subsets: ["latin"],
  // Light (the navbar's other links), regular, medium and semibold. Nothing bolder.
  weight: ["300", "400", "500", "600"],
  variable: "--font-livvic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SEO_TITLE, template: "%s · Chris Paynaganan" },
  description: SEO_DESCRIPTION,
  applicationName: "Chris Paynaganan",
  authors: [{ name: "Chris Paynaganan", url: SITE_URL }],
  creator: "Chris Paynaganan",
  openGraph: { type: "website", siteName: "Chris Paynaganan", locale: "en_PH", title: SEO_TITLE, description: SEO_DESCRIPTION },
  twitter: { card: "summary_large_image", title: SEO_TITLE, description: SEO_DESCRIPTION },
  // Search Console's "HTML tag" check: paste only the content="…" value into this Vercel variable.
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={livvic.variable}>
      <body className="flex min-h-dvh flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
