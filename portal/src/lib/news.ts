import { cache } from "react";
import { newsIntakeBaseUrl } from "@/lib/games";

type NewsImage = { url: string; width: number; height: number };
type NewsSource = { name: string; url: string };

export type NewsArticle = {
  id: number;
  title: string;
  seoTitle: string | null;
  summary: string;
  body: string;
  publishedAt: string;
  updatedAt: string;
  gameSlug: string;
  gameTitle: string;
  cover: NewsImage | null;
  sources: NewsSource[];
};

type NewsPage = { articles: NewsArticle[]; nextCursor: string | null };

export const formatNewsDate = (date: string) => new Intl.DateTimeFormat("th-TH", {
  dateStyle: "long", timeZone: "Asia/Bangkok",
}).format(new Date(date));

const thaiWords = new Intl.Segmenter("th", { granularity: "word" });
const editorialPageTitles = new Map<number, string>([
  [78, "ไก่ลุยตลาด เกมไก่วิ่งข้ามถนนหน้าตลาด"],
  [79, "Town Drop เกม Tower Rush วางชั้นอาคารซ้อนสูง"],
]);

export function getArticlePageTitle(article: Pick<NewsArticle, "id" | "title" | "seoTitle">) {
  const original = article.title.trim().replace(/\s+/g, " ");
  const withoutLegacyBrand = original.replace(/^PLAYROOM\s+เปิดให้ลองเล่น\s+/i, "");
  return conciseNewsText(article.seoTitle || editorialPageTitles.get(article.id) || withoutLegacyBrand || original, 63);
}

export function conciseNewsText(value: string, preferredLength: number) {
  const text = value.trim().replace(/\s+/g, " ");
  if (text.length <= preferredLength) return text;
  let shortened = "";
  for (const { index, segment, isWordLike } of thaiWords.segment(text)) {
    const end = index + segment.length;
    if (end > preferredLength) break;
    if (isWordLike || /[”’)]/.test(segment)) shortened = text.slice(0, end);
  }
  return shortened || text;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function httpsUrl(value: unknown) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function parseImage(value: unknown): NewsImage | null {
  if (!isRecord(value)) return null;
  const { width, height } = value;
  const url = httpsUrl(value.url);
  if (!url || url.origin !== new URL(newsIntakeBaseUrl()).origin || !url.pathname.startsWith("/storage/images/") ||
    typeof width !== "number" || !Number.isSafeInteger(width) || width < 1 ||
    typeof height !== "number" || !Number.isSafeInteger(height) || height < 1) return null;
  return { url: url.href, width, height };
}

function parseSource(value: unknown): NewsSource | null {
  if (!isRecord(value) || typeof value.source_name !== "string" || !value.source_name.trim()) return null;
  const url = httpsUrl(value.source_url);
  return url ? { name: value.source_name, url: url.href } : null;
}

function parseArticle(value: unknown): NewsArticle | null {
  if (!isRecord(value)) return null;
  const { id, title, summary, body, published_at: publishedAt, related_game: game } = value;
  if (value.status !== "published" || typeof id !== "number" || !Number.isSafeInteger(id) || id < 1 ||
    typeof title !== "string" || !title.trim() || typeof body !== "string" ||
    typeof publishedAt !== "string" || !Number.isFinite(Date.parse(publishedAt)) ||
    !isRecord(game) || typeof game.bundle_url !== "string" || !game.bundle_url || typeof game.title !== "string" ||
    typeof game.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(game.slug)) return null;

  return {
    id, title, body, publishedAt,
    seoTitle: typeof value.seo_title === "string" ? value.seo_title.trim().replace(/\s+/g, " ") || null : null,
    updatedAt: typeof value.updated_at === "string" && Number.isFinite(Date.parse(value.updated_at)) ? value.updated_at : publishedAt,
    summary: typeof summary === "string" ? summary : "",
    gameSlug: game.slug,
    gameTitle: game.title,
    cover: Array.isArray(value.images) ? value.images.map(parseImage).find((image) => image !== null) ?? null : null,
    sources: Array.isArray(value.sources) ? value.sources.map(parseSource).filter((source) => source !== null) : [],
  };
}

async function requestNews(path: string) {
  const key = process.env.NEWS_INTAKE_API_KEY;
  if (!key) throw new Error("News Intake consumer key is unavailable");
  return fetch(`${newsIntakeBaseUrl()}${path}`, {
    headers: { "X-API-Key": key },
    redirect: "error",
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(6000),
  });
}

export async function getGameNews({ limit, game, cursor }: {
  limit: number;
  game?: string;
  cursor?: string;
}): Promise<NewsPage | null> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (game) params.set("game", game);
  if (cursor) params.set("cursor", cursor);

  try {
    const response = await requestNews(`/v1/game-news?${params}`);
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    if (!isRecord(payload) || !Array.isArray(payload.items)) return null;
    return {
      articles: payload.items.map(parseArticle).filter((article) => article !== null),
      nextCursor: typeof payload.next_cursor === "string" ? payload.next_cursor : null,
    };
  } catch {
    return null;
  }
}

export const getNewsArticle = cache(async (slug: string) => {
  if (!/^[1-9]\d*$/.test(slug)) return null;
  const response = await requestNews(`/v1/stories/${slug}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`News Intake story request returned ${response.status}`);
  const payload: unknown = await response.json();
  const article = parseArticle(payload);
  return article && String(article.id) === slug ? article : null;
});
