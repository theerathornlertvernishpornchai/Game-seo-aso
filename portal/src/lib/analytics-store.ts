import { DatabaseSync } from "node:sqlite";
import type { AnalyticsEvent } from "@/lib/analytics-event";

let database: DatabaseSync | undefined;

function getDatabase() {
  if (database) return database;
  const filename = process.env.ANALYTICS_DB_PATH;
  if (!filename) throw new Error("Analytics storage is not configured");

  const opened = new DatabaseSync(filename);
  try {
    opened.exec(`
      PRAGMA busy_timeout = 1500;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS analytics_daily (
        day TEXT NOT NULL,
        kind TEXT NOT NULL,
        article_id INTEGER NOT NULL,
        count INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (day, kind, article_id)
      ) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS analytics_article_views
        ON analytics_daily (article_id) WHERE kind = 'article_view';
    `);
  } catch (error) {
    opened.close();
    throw error;
  }
  database = opened;
  return database;
}

const bangkokDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit",
});

export function recordEvent(event: AnalyticsEvent) {
  getDatabase().prepare(`
    INSERT INTO analytics_daily (day, kind, article_id, count) VALUES (?, ?, ?, 1)
    ON CONFLICT (day, kind, article_id) DO UPDATE SET count = count + 1
  `).run(bangkokDate.format(new Date()), event.kind, event.articleId);
}

export function readArticleViews(articleIds: readonly number[]): ReadonlyMap<number, number> | null {
  if (!process.env.ANALYTICS_DB_PATH) return null;
  if (!articleIds.length) return new Map();

  try {
    const placeholders = articleIds.map(() => "?").join(", ");
    const rows = getDatabase().prepare(`
      SELECT article_id, SUM(count) AS views
      FROM analytics_daily WHERE kind = 'article_view' AND article_id IN (${placeholders})
      GROUP BY article_id
    `).all(...articleIds);
    return new Map(rows.map((row) => [Number(row.article_id), Number(row.views)]));
  } catch (error) {
    console.error("Unable to read public article views", error);
    return null;
  }
}

export function readAnalytics(days: number) {
  const firstDay = bangkokDate.format(Date.now() - (days - 1) * 86_400_000);
  const db = getDatabase();
  const totals = db.prepare(`
    SELECT COALESCE(SUM(CASE WHEN kind IN ('site_view', 'article_view') THEN count END), 0) AS site_views,
           COALESCE(SUM(CASE WHEN kind = 'article_view' THEN count END), 0) AS article_views,
           COALESCE(SUM(CASE WHEN kind = 'article_click' THEN count END), 0) AS article_clicks,
           COALESCE(SUM(CASE WHEN kind = 'demo_click' THEN count END), 0) AS demo_clicks
    FROM analytics_daily WHERE day >= ?
  `).get(firstDay);
  const articles = db.prepare(`
    SELECT article_id,
           SUM(CASE WHEN kind = 'article_view' THEN count ELSE 0 END) AS views,
           SUM(CASE WHEN kind = 'article_click' THEN count ELSE 0 END) AS clicks,
           SUM(CASE WHEN kind = 'demo_click' THEN count ELSE 0 END) AS demos
    FROM analytics_daily WHERE day >= ? AND article_id > 0
    GROUP BY article_id ORDER BY views DESC, clicks DESC, article_id DESC
  `).all(firstDay).map((row) => ({
    id: Number(row.article_id), views: Number(row.views), clicks: Number(row.clicks), demos: Number(row.demos),
  }));

  return {
    siteViews: Number(totals?.site_views ?? 0), articleViews: Number(totals?.article_views ?? 0),
    articleClicks: Number(totals?.article_clicks ?? 0), demoClicks: Number(totals?.demo_clicks ?? 0), articles,
  };
}
