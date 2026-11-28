import type { MetadataRoute } from "next";
import { siteUrl, isSearchIndexable } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: isSearchIndexable() ? "/" : undefined,
      disallow: !isSearchIndexable()
        ? "/"
        : ["/admin", "/api/", "/login", "/auth/"],
    },
    sitemap: isSearchIndexable() ? `${siteUrl}/sitemap.xml` : undefined,
  };
}
