import type { MetadataRoute } from "next";
import { getActiveStyleCategories } from "@/lib/queries";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const categories = await getActiveStyleCategories().catch(() => []);

  const staticRoutes = [
    "",
    "/despre-mine",
    "/portofoliu",
    "/preturi",
    "/aftercare",
    "/programare",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const categoryRoutes = categories.map((cat) => ({
    url: `${baseUrl}/portofoliu/${cat.slug}`,
    lastModified: cat.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes];
}
