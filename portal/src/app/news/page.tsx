import type { Metadata } from "next";
import Link from "next/link";
import { NewsGrid } from "@/components/news-grid";
import { getGameNews } from "@/lib/news";

export const metadata: Metadata = {
  title: "ข่าวเกม",
  description: "อ่านข่าวเกมเข้าใหม่และบทความแนะนำเกมที่ลองเล่นได้บน PLAYROOM",
};

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ cursor?: string | string[] }> }) {
  const { cursor } = await searchParams;
  const page = await getGameNews({ limit: 12, cursor: typeof cursor === "string" && cursor.length <= 512 ? cursor : undefined });
  return (
    <main className="content-shell news-index">
      <h1>ข่าวเกม</h1>
      <p>เกมเข้าใหม่และเรื่องน่าอ่านก่อนกดเล่น</p>
      {page?.articles.length ? <NewsGrid articles={page.articles} /> : (
        <p className="news-notice">{page ? "ยังไม่มีข่าวในหน้านี้" : "โหลดข่าวไม่ได้ในขณะนี้"}</p>
      )}
      {(cursor || page?.nextCursor) && (
        <nav className="news-pagination" aria-label="หน้าข่าวเกม">
          {cursor && <Link className="news-more" href="/news">ข่าวล่าสุด</Link>}
          {page?.nextCursor && <Link className="news-more" href={{ pathname: "/news", query: { cursor: page.nextCursor } }}>ข่าวเก่ากว่า →</Link>}
        </nav>
      )}
    </main>
  );
}
