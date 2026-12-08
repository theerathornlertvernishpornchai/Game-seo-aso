import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { NewsGrid } from "@/components/news-grid";
import { getGameNews } from "@/lib/news";
import { siteDescription, siteName, socialImage } from "@/lib/site";

type PageProps = { searchParams: Promise<{ cursor?: string | string[] }> };

function validCursor(cursor: string | string[] | undefined) {
  return typeof cursor === "string" && cursor.length <= 512 ? cursor : undefined;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const cursor = validCursor((await searchParams).cursor);
  const url = cursor ? `/news?${new URLSearchParams({ cursor })}` : "/news";
  const title = cursor ? "ข่าวเกมย้อนหลัง" : "ข่าวเกมล่าสุด";
  return {
    title,
    description: siteDescription,
    alternates: { canonical: url },
    openGraph: { title, description: siteDescription, url, siteName, locale: "th_TH", type: "website", images: [socialImage] },
  };
}

export default async function NewsPage({ searchParams }: PageProps) {
  const { cursor } = await searchParams;
  const page = await getGameNews({ limit: 12, cursor: validCursor(cursor) });
  return (
    <main id="main-content" className="page-width content-shell news-index">
      <header className="index-heading">
        <h1>{cursor ? "ข่าวเกมย้อนหลัง" : "ข่าวเกมล่าสุด"}</h1>
        <p>ติดตามเกมเข้าใหม่และอัปเดต พร้อมเปิดทดลองเล่นจากบทความ</p>
      </header>
      {page?.articles.length ? <NewsGrid articles={page.articles} /> : (
        <p className="news-notice">{page ? "ยังไม่มีข่าวในหน้านี้" : "โหลดข่าวไม่ได้ในขณะนี้"}</p>
      )}
      {(cursor || page?.nextCursor) && (
        <nav className="news-pagination" aria-label="หน้าข่าวเกม">
          {cursor && <Link className="news-more" href="/news"><Icon name="back" /> ข่าวล่าสุด</Link>}
          {page?.nextCursor && <Link className="news-more" href={{ pathname: "/news", query: { cursor: page.nextCursor } }}>ข่าวเก่ากว่า <Icon name="forward" /></Link>}
        </nav>
      )}
    </main>
  );
}
