import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame, installedGamePath } from "@/lib/games";

type PageProps = { params: Promise<{ slug: string }> };

export default async function PlayPage({ params }: PageProps) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) notFound();
  const gameSrc = installedGamePath(game);
  if (!gameSrc) {
    return (
      <main className="play-waiting">
        <div className="waiting-card"><span className="eyebrow">PLAYROOM / SYNC</span><h1>{game.title}</h1><p>เกมยังไม่ถูกซิงก์ลงเครื่องนี้</p><code>npm run sync:games</code><Link href={`/games/${game.slug}`}>กลับไปหน้ารายละเอียด</Link></div>
      </main>
    );
  }

  return (
    <main className="play-page">
      <header className="play-toolbar">
        <Link className="play-brand" href="/" aria-label="กลับหน้าแรก"><span>PR</span> PLAYROOM</Link>
        <div className="play-title"><span className="live-dot" />{game.title}</div>
        <Link className="play-close" href={`/games/${game.slug}`}>ปิดเกม</Link>
      </header>
      <div className="play-stage">
        <iframe
          className="play-frame"
          src={gameSrc}
          title={`เล่นเกม ${game.title}`}
          allow="fullscreen; gamepad"
          allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups"
        />
      </div>
      <footer className="play-footer"><span>GAME VERSION {game.version.version}</span><span>กด ESC เพื่อออกจากโหมดเต็มจอ</span></footer>
    </main>
  );
}
