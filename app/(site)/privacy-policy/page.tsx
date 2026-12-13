import type { Metadata } from "next";
import { getLegal } from "@/lib/content";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy-policy" } };

export default async function Page() {
  const doc = await getLegal("privacy");
  return <LegalPage doc={doc} other={{ label: "Read the terms and conditions", href: "/terms-and-conditions" }} />;
}
