import type { MetadataRoute } from "next";
import { siteUrl, isSearchIndexable } from "@/lib/seo";
import { getCities, getEvents } from "@/lib/data";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isSearchIndexable()) return [];
  const [cities, events] = await Promise.all([getCities(), getEvents()]);
  return [
    "",
    "/cities",
    "/enterprise",
    "/events",
    "/membership",
    "/partners",
    "/experts",
    "/about",
    "/ecosystem",
    "/book",
    "/privacy",
    "/terms",
    ...cities.map((c) => `/cities/${c.slug}`),
    ...events.map((e) => `/events/${e.slug}`),
  ].map((path) => ({
    url: siteUrl + path,
    changeFrequency: path ? "weekly" : "daily",
    priority: path ? 0.7 : 1,
  }));
}
