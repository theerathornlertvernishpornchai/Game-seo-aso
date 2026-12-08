import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { getGame, installedGamePath } from "@/lib/games";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const game = await getGame((await params).slug);
  return {
    title: game ? `ทดลองเล่น ${game.title}` : "ทดลองเล่นเกม",
    robots: { index: false, follow: true },
  };
}

export default async function PlayPage({ params }: PageProps) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) notFound();
  const gameSrc = installedGamePath(game);
  if (!gameSrc) {
    return (
      <main id="main-content" className="play-waiting">
        <div className="waiting-card"><h1>{game.title}</h1><p>เกมยังเปิดเล่นไม่ได้ในตอนนี้</p><Link href={`/games/${game.slug}`} className="news-more"><Icon name="back" /> กลับไปหน้ารายละเอียด</Link></div>
      </main>
    );
  }

  return (
    <main id="main-content" className="play-page">
      <header className="page-width play-toolbar">
        <h1>{game.title}</h1>
        <Link className="play-close" href={`/games/${game.slug}`}><Icon name="close" /> ปิดเกม</Link>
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
    </main>
  );
}
