import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Served at /robots.txt. Studio, NDA files and unlocked project views stay out of search.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/studio", "/nda/", "/files/", "/projects/*/unlocked"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
