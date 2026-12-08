import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { NewsGrid } from "@/components/news-grid";
import { getGameNews } from "@/lib/news";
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
  const news = await getGameNews({ limit: 4 });
  const articles = news?.articles ?? [];
  const featured = articles.find((article) => article.cover) ?? articles[0];
  const supporting = articles.find((article) => article.id !== featured?.id && article.cover);

  return (
    <main id="main-content">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: siteName, url: siteUrl, inLanguage: "th" }} />
      <section className="hero-wrap">
        <div className={`hero-grid page-width${featured ? "" : " hero-single"}`}>
          <div className="hero-copy">
            <h1>ข่าวเกม<br /><em>ที่ลองเล่นได้</em></h1>
            <p>อ่านเรื่องเกมใหม่และอัปเดตล่าสุด แล้วเปิดเกมที่สนใจจากในบทความ</p>
            <Link className="button button-lime" href="#latest-news">อ่านข่าวล่าสุด <Icon name="down" /></Link>
          </div>
          {featured && (
            <Link className="spotlight" href={`/news/${featured.id}`}>
              {featured.cover && (
                <div className="spotlight-art" aria-hidden="true">
                  {supporting?.cover && <Image className="spotlight-secondary" src={supporting.cover.url} width={supporting.cover.width} height={supporting.cover.height} sizes="160px" alt="" unoptimized />}
                  <Image className="spotlight-primary" src={featured.cover.url} width={featured.cover.width} height={featured.cover.height} sizes="(max-width: 720px) 152px, 220px" alt="" preload unoptimized />
                </div>
              )}
              <div className="spotlight-caption">
                <div><p>ข่าวเด่น</p><strong>{featured.title}</strong></div>
                <span className="round-icon"><Icon name="forward" /></span>
              </div>
            </Link>
          )}
        </div>
      </section>

      <section id="latest-news" className="page-width content-shell" aria-labelledby="latest-news-title">
        <div className="news-heading">
          <h2 id="latest-news-title">ข่าวเกมล่าสุด</h2>
          <Link className="news-more" href="/news">ดูข่าวทั้งหมด <Icon name="forward" /></Link>
        </div>
        {articles.length ? <NewsGrid articles={articles} /> : (
          <p className="news-notice">{news ? "ยังไม่มีข่าวเกม" : "โหลดข่าวไม่ได้ในขณะนี้"}</p>
        )}
      </section>
    </main>
  );
}
