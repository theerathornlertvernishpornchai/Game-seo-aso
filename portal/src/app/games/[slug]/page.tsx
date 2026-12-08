import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame, installedGamePath } from "@/lib/games";
import { newsArticles } from "@/lib/news";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) return { title: "ไม่พบเกม" };
  return {
    title: `${game.title} | PLAYROOM`,
    description: game.description || `เล่น ${game.title} บนเว็บได้ทันที`,
    openGraph: { title: game.title, description: game.description || "เล่นเกมบนเว็บได้ทันที" },
  };
}

export default async function GameDetail({ params }: PageProps) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) notFound();
  const gameSrc = installedGamePath(game);
  const relatedArticles = newsArticles.filter((article) => article.gameSlug === game.slug);

  return (
    <main className="detail-page">
      <div className="detail-topline"><Link className="back-link" href="/">กลับไปหน้าเกม</Link><span>GAME / {game.category?.name || "ARCADE"}</span></div>
      <div className="detail-heading">
        <div>
          <p className="eyebrow">เกมที่เผยแพร่แล้ว <span className="live-dot" /></p>
          <h1>{game.title}</h1>
          <p className="detail-description">{game.description || "เกมเบราว์เซอร์ เล่นได้ทันที"}</p>
          <div className="tag-list">{(game.tags || []).map((tag) => <span key={tag}>{tag}</span>)}</div>
        </div>
        <div className="detail-cta">
          <span>เวอร์ชัน {game.version.version}</span>
          {gameSrc ? <Link className="button button-lime" href={`/play/${game.slug}`}>เล่นเกม <span aria-hidden="true">＋</span></Link> : <span className="sync-pending">เกมกำลังเตรียมไฟล์</span>}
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
          <div className="frame-placeholder"><span>◌</span><h2>กำลังเตรียมเกม</h2><p>รัน <code>npm run sync:games</code> ในโฟลเดอร์ portal เพื่อดึงไฟล์เกม</p></div>
        )}
      </div>

      {relatedArticles.length > 0 && (
        <section className="game-related-news" aria-labelledby="game-related-title">
          <h2 id="game-related-title">อ่านเกี่ยวกับเกมนี้</h2>
          <ul>
            {relatedArticles.map((article) => (
              <li key={article.slug}><Link href={`/news/${article.slug}`}>{article.title}</Link></li>
            ))}
          </ul>
        </section>
      )}
      <div className="detail-footer"><p>เล่นแล้วสนุกไหม? ลองเกมอื่นในคลัง</p><Link href="/#games">ดูเกมทั้งหมด</Link></div>
    </main>
  );
}
