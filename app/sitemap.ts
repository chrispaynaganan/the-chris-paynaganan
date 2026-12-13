import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";

// Served at /sitemap.xml. Rebuilt hourly so projects added in Studio show up without a deploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority,
  });

  // NDA projects are left out: their pages are marked noindex.
  const projects = (await getProjects()).filter((p) => !p.locked);

  return [
    page("", 1),
    page("/about", 0.8),
    page("/business", 0.8),
    page("/systems", 0.6),
    page("/gallery", 0.5),
    page("/contact", 0.6),
    ...projects.flatMap((p) => [
      page(`/projects/${p.slug}`, 0.9),
      ...(p.docsUrl ? [page(`/projects/${p.slug}/documentation`, 0.5)] : []),
      ...(p.designSystemUrl ? [page(`/projects/${p.slug}/design-system`, 0.5)] : []),
    ]),
    page("/privacy-policy", 0.2),
    page("/terms-and-conditions", 0.2),
  ];
}
