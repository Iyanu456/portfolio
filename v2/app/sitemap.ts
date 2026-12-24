import type { MetadataRoute } from "next";
import { getPublicPosts } from "@/lib/public-posts";
import { getPublicDesignProjects } from "@/lib/public-design-projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://localhost:3000").replace(/\/$/, "");
  const posts = await getPublicPosts();
  const designProjects = await getPublicDesignProjects();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/work`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/design`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/tech`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/architecture`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/blog`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/shelf`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/substack`, changeFrequency: "monthly", priority: 0.4 }
  ];
  return [
    ...staticRoutes,
    ...posts.map((post) => ({ url: `${siteUrl}/shelf/${post.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...designProjects.map((project) => ({ url: `${siteUrl}/design/${project.slug}`, changeFrequency: "monthly" as const, priority: 0.7 }))
  ];
}
