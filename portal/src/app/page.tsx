import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { TrackedLink } from "@/components/analytics";
import { ArticleViews } from "@/components/article-views";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { NewsGrid } from "@/components/news-grid";
import { trackingEvent } from "@/lib/analytics-server";
import { readArticleViews } from "@/lib/analytics-store";
import { formatNewsDate, getArticlePageTitle, getGameNews } from "@/lib/news";
import { siteDescription, siteName, siteUrl, socialImage } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", url: "/", siteName, locale: "th_TH",
    title: `${siteName} | ข่าวเกมและทดลองเล่นบนเว็บ`, description: siteDescription, images: [socialImage],
  },
};

export default async function Home() {
  await connection();
  const news = await getGameNews({ limit: 5 });
  const articles = news?.articles ?? [];
  const [featured, ...latest] = articles;
  const views = readArticleViews(articles.map(({ id }) => id));

  return (
    <main id="main-content" className="page-width newsroom">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: siteName, url: siteUrl, inLanguage: "th" }} />
      <header className="newsroom-heading">
        <div>
          <h1>ข่าวเกม</h1>
          <p>เกมใหม่และอัปเดตที่คุณลองเล่นได้จากในบทความ</p>
        </div>
        <Link className="news-more" href="/news">ข่าวทั้งหมด <Icon name="forward" /></Link>
      </header>

      {featured ? (
        <div className={`newsroom-grid${latest.length ? "" : " newsroom-single"}`} id="latest-news">
          <article className="lead-story" aria-labelledby="lead-title">
            <TrackedLink className={`lead-link${featured.cover ? "" : " lead-text-only"}`} href={`/news/${featured.id}`} event={trackingEvent({ kind: "article_click", articleId: featured.id })}>
              {featured.cover && (
                <div className="lead-media">
                  <Image src={featured.cover.url} width={featured.cover.width} height={featured.cover.height} alt={`ภาพจากเกม ${featured.gameTitle}`} preload unoptimized />
                </div>
              )}
              <div className="lead-copy">
                <p className="lead-label">ข่าวเด่น</p>
                <h2 id="lead-title">{getArticlePageTitle(featured)}</h2>
                {featured.summary && <p className="lead-summary">{featured.summary}</p>}
                <div className="lead-footer">
                  <div className="lead-meta">
                    <time dateTime={featured.publishedAt}>{formatNewsDate(featured.publishedAt)}</time>
                    <ArticleViews count={views ? views.get(featured.id) ?? 0 : undefined} />
                  </div>
                  <span className="lead-action">อ่านข่าว <Icon name="forward" /></span>
                </div>
              </div>
            </TrackedLink>
          </article>
          {latest.length > 0 && (
            <section className="latest-rail" aria-labelledby="latest-news-title">
              <h2 id="latest-news-title">ข่าวล่าสุด</h2>
              <NewsGrid articles={latest} variant="rail" views={views} />
            </section>
          )}
        </div>
      ) : (
        <div id="latest-news">
          <p className="news-notice">{news ? "ยังไม่มีข่าวเกม" : "โหลดข่าวไม่ได้ในขณะนี้"}</p>
        </div>
      )}
    </main>
  );
}
