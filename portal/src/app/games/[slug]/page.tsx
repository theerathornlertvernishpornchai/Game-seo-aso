import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackedLink } from "@/components/analytics";
import { Icon } from "@/components/icons";
import { trackingEvent } from "@/lib/analytics-server";
import { getGame, installedGamePath } from "@/lib/games";
import { getGameNews } from "@/lib/news";
import { siteName, socialImage } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) return { title: "ไม่พบเกม" };
  const description = game.description || `ดูข้อมูลและทดลองเล่น ${game.title} บนเว็บ`;
  const url = `/games/${game.slug}`;
  return {
    title: game.title,
    description,
    alternates: { canonical: url },
    openGraph: { title: game.title, description, url, siteName, locale: "th_TH", type: "website", images: [socialImage] },
  };
}

export default async function GameDetail({ params }: PageProps) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) notFound();
  const gameSrc = installedGamePath(game);
  const relatedArticles = (await getGameNews({ game: game.slug, limit: 3 }))?.articles ?? [];

  return (
    <main id="main-content" className="page-width content-shell detail-page">
      <div className="breadcrumbs"><Link href="/news"><Icon name="back" /> ข่าวเกม</Link></div>
      <div className="detail-heading">
        <div>
          <h1>{game.title}</h1>
          <p className="detail-description">{game.description || "เกมเบราว์เซอร์ เล่นได้ทันที"}</p>
          <div className="tag-list">{(game.tags || []).map((tag) => <span key={tag}>{tag}</span>)}</div>
        </div>
        <div className="detail-cta">
          <span>เวอร์ชัน {game.version.version}</span>
          {gameSrc ? <Link className="button button-lime" href={`/play/${game.slug}`}><Icon name="play" /> ทดลองเล่น</Link> : <span>เกมกำลังเตรียมไฟล์</span>}
        </div>
      </div>

      <div className={`game-frame-wrap ${gameSrc ? "is-ready" : "is-pending"}`}>
        {gameSrc ? (
          <iframe
            className="game-frame"
            src={gameSrc}
            title={`เกม ${game.title}`}
            allow="fullscreen; gamepad"
            allowFullScreen
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups"
          />
        ) : (
          <div className="frame-placeholder"><h2>กำลังเตรียมเกม</h2><p>กลับมาลองเล่นใหม่ภายหลัง</p></div>
        )}
      </div>

      {relatedArticles.length > 0 && (
        <section className="game-related-news" aria-labelledby="game-related-title">
          <h2 id="game-related-title">อ่านเกี่ยวกับเกมนี้</h2>
          <ul>
            {relatedArticles.map((article) => (
              <li key={article.id}><TrackedLink href={`/news/${article.id}`} event={trackingEvent({ kind: "article_click", articleId: article.id })}>{article.title}</TrackedLink></li>
            ))}
          </ul>
        </section>
      )}
      <div className="detail-footer"><Link className="news-more" href="/news">ดูข่าวเกมทั้งหมด <Icon name="forward" /></Link></div>
    </main>
  );
}
