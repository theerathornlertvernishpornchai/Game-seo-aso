import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { getGame, installedGamePath } from "@/lib/games";
import { formatNewsDate, getNewsArticle } from "@/lib/news";
import { siteName, siteUrl, socialImage } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };

async function loadArticle({ params }: PageProps) {
  const { slug } = await params;
  if (slug === "chikenroad-first-run") permanentRedirect("/news/70");
  if (slug === "town-drop-on-playroom") permanentRedirect("/news/72");
  const article = await getNewsArticle(slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const article = await loadArticle({ params });
  const url = `/news/${article.id}`;
  const description = article.summary || article.body.replace(/\s+/g, " ").slice(0, 160);
  const cover = article.cover ?? socialImage;
  return {
    title: article.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article", title: article.title, description, url, siteName, locale: "th_TH",
      publishedTime: article.publishedAt, modifiedTime: article.updatedAt, images: [cover],
    },
    twitter: { card: "summary_large_image", title: article.title, description, images: [cover.url] },
  };
}

export default async function NewsArticlePage({ params }: PageProps) {
  const article = await loadArticle({ params });
  const game = await getGame(article.gameSlug);
  const ready = game && Boolean(installedGamePath(game));
  const url = `${siteUrl}/news/${article.id}`;

  return (
    <main id="main-content" className="page-width content-shell news-article">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "NewsArticle", headline: article.title, description: article.summary || undefined, image: article.cover ? [article.cover.url] : undefined,
          datePublished: article.publishedAt, dateModified: article.updatedAt, url, mainEntityOfPage: url, inLanguage: "th",
          publisher: { "@type": "Organization", name: siteName, url: siteUrl, logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` } } },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: siteName, item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "ข่าวเกม", item: `${siteUrl}/news` },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ] },
      ] }} />
      <nav className="breadcrumbs" aria-label="เส้นทางหน้าเว็บ">
        <Link href="/">หน้าแรก</Link><Icon name="chevron" /><Link href="/news">ข่าวเกม</Link>
      </nav>
      <article className="article-layout">
        <header className="article-heading">
          <p className="news-category">{article.gameTitle} · <time dateTime={article.publishedAt}>{formatNewsDate(article.publishedAt)}</time></p>
          <h1>{article.title}</h1>
          {article.summary && <p className="news-summary">{article.summary}</p>}
        </header>
        <div className="article-content">
          {article.cover && (
            <figure className="news-cover">
              <Image src={article.cover.url} width={article.cover.width} height={article.cover.height} alt={`ภาพจากเกม ${article.gameTitle}`} preload unoptimized />
            </figure>
          )}
          <div className="news-body">
            {article.body.trim().split(/\r?\n[ \t]*\r?\n+/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        </div>
        <section className="news-play" aria-labelledby="news-play-title">
          <h2 id="news-play-title">{article.gameTitle}</h2>
          {ready ? (
            <Link className="button button-lime" href={`/play/${article.gameSlug}`}>
              <Icon name="play" /> ทดลองเล่น {article.gameTitle}
            </Link>
          ) : (
            <div>
              <p>เกมนี้ยังเปิดเล่นไม่ได้ในตอนนี้</p>
              <Link href={game ? `/games/${game.slug}` : "/news"}>
                {game ? "ดูรายละเอียดเกม" : "ดูข่าวอื่น"}
              </Link>
            </div>
          )}
        </section>
        {article.sources.length > 0 && (
          <section className="article-sources game-related-news" aria-labelledby="news-sources-title">
            <h2 id="news-sources-title">แหล่งอ้างอิง</h2>
            <ul>{article.sources.map((source) => <li key={`${source.name}:${source.url}`}><a href={source.url}>{source.name} <Icon name="external" /></a></li>)}</ul>
          </section>
        )}
      </article>
    </main>
  );
}
