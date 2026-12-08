import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type Game = {
  id: number;
  slug: string;
  title: string;
  description: string;
  category?: { code: string; name: string };
  tags?: string[];
  published_at?: string;
  updated_at?: string;
  version: {
    version: number;
    sha256: string;
    bytes?: number;
    file_count?: number;
    unpacked_bytes?: number;
    root_prefix?: string;
    entry: string;
  };
  bundle_url: string;
};

export type GamesResult = { items: Game[]; error?: string };

export const newsIntakeBaseUrl = () =>
  (process.env.NEWS_INTAKE_BASE_URL || "https://bluedragon-th.xyz").replace(/\/$/, "");

export async function getPublishedGames(): Promise<GamesResult> {
  const key = process.env.NEWS_INTAKE_API_KEY;
  if (!key) return { items: [], error: "ยังไม่ได้ตั้งค่า NEWS_INTAKE_API_KEY ใน portal/.env.local" };

  try {
    // The consumer key already scopes which categories and published games are visible.
    // Do not add a category query here: the API's category code may differ per consumer.
    const response = await fetch(`${newsIntakeBaseUrl()}/v1/games?limit=100`, {
      headers: { "X-API-Key": key },
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      return { items: [], error: `News Intake ตอบ ${response.status}` };
    }

    const payload = (await response.json()) as { items?: Game[] };
    return { items: Array.isArray(payload.items) ? payload.items : [] };
  } catch {
    return { items: [], error: "เชื่อมต่อ News Intake ไม่สำเร็จ" };
  }
}

export async function getGame(slug: string) {
  const { items } = await getPublishedGames();
  return items.find((game) => game.slug === slug);
}

export function installedGamePath(game: Game) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(game.slug)) return null;
  const entry = (game.version.entry || "index.html").replaceAll("\\", "/");
  const segments = entry.split("/");
  if (
    entry.startsWith("/") ||
    /^[a-zA-Z]:/.test(entry) ||
    segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    return null;
  }

  const gameDir = path.join(process.cwd(), "public", "games", game.slug);
  const installedSha = path.join(gameDir, ".sha256");
  const entryPath = path.resolve(gameDir, ...segments);
  const prefix = `${path.resolve(gameDir)}${path.sep}`;
  if (!entryPath.startsWith(prefix) || !existsSync(entryPath) || !existsSync(installedSha)) return null;
  if (readFileSync(installedSha, "utf8").trim() !== game.version.sha256) return null;

  const gameOrigin = process.env.GAMES_ORIGIN?.replace(/\/$/, "");
  if (!gameOrigin) return null;
  try {
    const parsed = new URL(gameOrigin);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    const filePath = `/games/${encodeURIComponent(game.slug)}/${segments.map(encodeURIComponent).join("/")}`;
    return `${parsed.origin}${filePath}`;
  } catch {
    return null;
  }
}
