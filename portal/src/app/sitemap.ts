import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getGameNews } from "@/lib/news";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const entries: MetadataRoute.Sitemap = [{ url: `${siteUrl}/` }, { url: `${siteUrl}/news` }];
  const seenIds = new Set<number>();
  const seenCursors = new Set<string>();
  let cursor: string | undefined;

  for (let pageIndex = 0; pageIndex < 50; pageIndex++) {
    const page = await getGameNews({ limit: 100, cursor });
    if (!page) throw new Error("Unable to load published stories for the sitemap");
    for (const article of page.articles) {
      if (seenIds.has(article.id)) continue;
      seenIds.add(article.id);
      entries.push({ url: `${siteUrl}/news/${article.id}`, lastModified: article.updatedAt, images: article.cover ? [article.cover.url] : undefined });
    }
    if (!page.nextCursor || seenCursors.has(page.nextCursor)) break;
    seenCursors.add(page.nextCursor);
    cursor = page.nextCursor;
  }

  return entries;
}
