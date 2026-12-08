import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame, installedGamePath } from "@/lib/games";
import { getNewsArticle } from "@/lib/news";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const article = getNewsArticle((await params).slug);
  if (!article) notFound();
  return {
    title: article.title,
    description: article.summary,
    openGraph: { type: "article", title: article.title, description: article.summary },
  };
}

export default async function NewsArticlePage({ params }: PageProps) {
  const article = getNewsArticle((await params).slug);
  if (!article) notFound();

  const game = await getGame(article.gameSlug);
  const ready = game && Boolean(installedGamePath(game));

  return (
    <main className="content-shell news-article">
      <Link className="back-link" href="/news">← ข่าวเกมทั้งหมด</Link>
      <article>
        <header>
          <p className="news-category">{article.category} · {article.gameTitle}</p>
          <h1>{article.title}</h1>
          <p className="news-summary">{article.summary}</p>
        </header>
        <div className="news-body">
          {article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <section className="news-play" aria-labelledby="news-play-title">
          <h2 id="news-play-title">{article.gameTitle}</h2>
          {ready ? (
            <Link className="button button-lime" href={`/play/${article.gameSlug}`}>
              ลองเล่น {article.gameTitle}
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
      </article>
    </main>
  );
}
