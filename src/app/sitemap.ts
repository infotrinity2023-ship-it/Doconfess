import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { sql } from "@/lib/db";
import { POST_TYPES } from "@/lib/post-types";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const SITEMAP_POST_LIMIT = 5000;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: absoluteUrl("/explore"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/guidelines"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/court"), lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: absoluteUrl("/khel"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/khel/room-404"), lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: absoluteUrl("/khel/doshi-kaun"), lastModified: now, changeFrequency: "weekly", priority: 0.6 },
  ];

  for (const type of POST_TYPES) {
    pages.push({
      url: absoluteUrl(`/?type=${type}`),
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.7,
    });
  }
  for (const category of CATEGORIES) {
    pages.push({
      url: absoluteUrl(`/?category=${encodeURIComponent(category)}`),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.6,
    });
  }

  const posts = await sql<{ id: string; created_at: string | Date }>(
    `select id, created_at
     from confessions
     where deleted = false and hidden = false
     order by created_at desc
     limit $1`,
    [SITEMAP_POST_LIMIT],
  );
  for (const post of posts) {
    pages.push({
      url: absoluteUrl(`/c/${post.id}`),
      lastModified: new Date(post.created_at),
      changeFrequency: "daily",
      priority: 0.5,
    });
  }
  const cases = await sql<{ id: string; published_at: string | Date | null }>(
    `select id, published_at from kalesh_cases
     where status = 'published' and hidden = false
     order by published_at desc nulls last
     limit 500`,
  );
  for (const item of cases) {
    pages.push({
      url: absoluteUrl(`/court/${item.id}`),
      lastModified: item.published_at ? new Date(item.published_at) : now,
      changeFrequency: "daily",
      priority: 0.5,
    });
  }
  return pages;
}
