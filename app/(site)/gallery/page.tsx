import type { Metadata } from "next";
import { getSite } from "@/lib/content";
import { GalleryGrid } from "./GalleryGrid";

export const metadata: Metadata = { title: "Gallery", alternates: { canonical: "/gallery" } };

export default async function GalleryPage() {
  const site = await getSite();
  return (
    <main className="mx-auto flex max-w-site animate-fade-in flex-col gap-10 px-gutter pt-12 pb-20 md:pt-26">
      <div className="flex max-w-2xl flex-col gap-4">
                <h1 className="text-4xl font-medium tracking-tight md:text-hero">Designing out of curiosity.</h1>
        <p className="text-muted">My mood board. Ideas I wanted to try, whether or not they ever get built.</p>
      </div>
      <GalleryGrid items={site.gallery} />
    </main>
  );
}
