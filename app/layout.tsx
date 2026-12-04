import type { Metadata } from "next";
import { Livvic } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
// The liquid-glass components inject their CSS with JavaScript; loading it here too
// means the mobile tab bar is styled from the first paint (no layout shift).
import "glisse/styles.css";
import "./globals.css";

const livvic = Livvic({
  subsets: ["latin"],
  // Light (the navbar's other links), regular, medium and semibold. Nothing bolder.
  weight: ["300", "400", "500", "600"],
  variable: "--font-livvic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.chrispaynaganan.com"),
  title: { default: "Chris Paynaganan — Product & Experience Designer", template: "%s · Chris Paynaganan" },
  description:
    "Product & Experience Designer based in Batangas. Healthcare, maritime, coaching and voice projects, written up like diary entries.",
  openGraph: { type: "website", siteName: "Chris Paynaganan", locale: "en_PH" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={livvic.variable}>
      <body className="flex min-h-screen flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
