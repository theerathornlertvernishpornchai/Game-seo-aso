import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getGame, installedGamePath } from "@/lib/games";
import { formatNewsDate, getNewsArticle } from "@/lib/news";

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
  return {
    title: article.title,
    description: article.summary,
    openGraph: {
      type: "article", title: article.title, description: article.summary, publishedTime: article.publishedAt,
      images: article.cover ? [article.cover] : undefined,
    },
  };
}

export default async function NewsArticlePage({ params }: PageProps) {
  const article = await loadArticle({ params });
  const game = await getGame(article.gameSlug);
  const ready = game && Boolean(installedGamePath(game));

  return (
    <main className="content-shell news-article">
      <Link className="back-link" href="/news">← ข่าวเกมทั้งหมด</Link>
      <article>
        <header>
          <p className="news-category">{article.gameTitle} · <time dateTime={article.publishedAt}>{formatNewsDate(article.publishedAt)}</time></p>
          <h1>{article.title}</h1>
          {article.summary && <p className="news-summary">{article.summary}</p>}
        </header>
        {article.cover && (
          <figure className="news-cover">
            <Image src={article.cover.url} width={article.cover.width} height={article.cover.height} alt={`ภาพประกอบ ${article.gameTitle}`} unoptimized />
          </figure>
        )}
        <p className="news-body">{article.body}</p>
        <section className="news-play" aria-labelledby="news-play-title">
          <h2 id="news-play-title">{article.gameTitle}</h2>
          {ready ? (
            <Link className="button button-lime" href={`/play/${article.gameSlug}`}>
              ทดลองเล่น {article.gameTitle}
            </Link>
          ) : (
            <div>
              <p>เกมนี้ยังเปิดเล่นไม่ได้ในตอนนี้</p>
              <Link href={game ? `/games/${game.slug}` : "/#games"}>
                {game ? "ดูรายละเอียดเกม" : "ดูเกมอื่น"}
              </Link>
            </div>
          )}
        </section>
        {article.sources.length > 0 && (
          <section className="game-related-news" aria-labelledby="news-sources-title">
            <h2 id="news-sources-title">แหล่งอ้างอิง</h2>
            <ul>{article.sources.map((source) => <li key={`${source.name}:${source.url}`}><a href={source.url}>{source.name}</a></li>)}</ul>
          </section>
        )}
      </article>
    </main>
  );
}
