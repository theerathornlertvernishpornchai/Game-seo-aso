import Link from "next/link";
import { connection } from "next/server";
import { GameLibrary } from "@/components/game-library";
import { NewsGrid } from "@/components/news-grid";
import { getPublishedGames, installedGamePath } from "@/lib/games";
import { getGameNews } from "@/lib/news";

export default async function Home() {
  await connection();
  const [{ items, error }, news] = await Promise.all([getPublishedGames(), getGameNews({ limit: 3 })]);
  const installedSlugs = items.filter((game) => installedGamePath(game)).map((game) => game.slug);
  const featured = items[0];

  return (
    <main>
      <section className="hero-wrap">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span className="live-dot" /> GAME PORTAL <span className="eyebrow-divider">/</span> เล่นได้บนเว็บ</p>
            <h1>พักแป๊บ<br />แล้ว <em>ไปเล่น</em></h1>
            <p className="hero-description">อ่านข่าวเกมเข้าใหม่ แล้วลองเล่นเกมที่สนใจได้ทันทีบนเว็บ</p>
            <div className="hero-actions">
              <Link className="button button-lime" href="#games">เลือกเกม <span aria-hidden="true">＋</span></Link>
              <Link className="button button-outline" href="#latest-news">อ่านข่าวเกม</Link>
            </div>
            <div className="hero-metrics">
              <div><strong>{String(items.length).padStart(2, "0")}</strong><span>เกมที่เผยแพร่</span></div>
              <span className="metric-rule" />
              <div><strong>01</strong><span>กดแล้วเริ่มเล่น</span></div>
            </div>
          </div>
          <div className="hero-art" aria-label="ภาพประกอบเกมไก่ข้ามถนนหน้าตลาด">
            <div className="hero-art-sky" />
            <div className="hero-sun" />
            <div className="hero-sticker sticker-top">NEW<br /><b>GAME</b></div>
            <div className="hero-road">
              <span /><span /><span />
            </div>
            <div className="hero-chicken" aria-hidden="true">🐔</div>
            <div className="hero-vehicle vehicle-one" aria-hidden="true">🛺</div>
            <div className="hero-vehicle vehicle-two" aria-hidden="true">🚕</div>
            <div className="hero-art-caption"><span>01 / FIRST DROP</span><strong>{featured?.title || "เกมใหม่กำลังมา"}</strong></div>
            <div className="hero-sticker sticker-bottom">กดเล่น<br />ได้เลย</div>
          </div>
        </div>
        <div className="hero-bottomline"><span>เล่นบนเว็บได้ทันที</span><a href="#latest-news">ข่าวเกมล่าสุด <b aria-hidden="true">↓</b></a></div>
      </section>

      <section className="content-shell">
        <section id="latest-news" className="home-news" aria-labelledby="latest-news-title">
          <div className="news-heading">
            <h2 id="latest-news-title">ข่าวเกมล่าสุด</h2>
            <Link className="news-more" href="/news">ดูข่าวทั้งหมด <span aria-hidden="true">→</span></Link>
          </div>
          {news?.articles.length ? <NewsGrid articles={news.articles} /> : (
            <p className="news-notice">{news ? "ยังไม่มีข่าวเกม" : "โหลดข่าวไม่ได้ในขณะนี้"}</p>
          )}
        </section>
        {error && <p className="api-notice" role="status">API ยังเชื่อมต่อไม่ได้: {error} ตรวจค่า key และสิทธิ์ consumer แล้วลองใหม่</p>}
        <GameLibrary games={items} installedSlugs={installedSlugs} />
        <section className="how-section" id="how-it-works" aria-labelledby="how-title">
          <div className="how-intro">
            <p className="eyebrow">เล่นง่าย ไม่วุ่นวาย</p>
            <h2 id="how-title">เปิดเว็บ<br />แล้วเริ่มได้เลย</h2>
            <p>เกมถูกดึงจากรายการที่เผยแพร่ แล้วจัดเก็บไว้บนเว็บนี้เพื่อให้เปิดได้ไวและเล่นต่อเนื่อง</p>
          </div>
          <div className="how-steps">
            <article><span className="step-number">01</span><div><h3>เลือกเกม</h3><p>ดูรายละเอียดและวิธีเล่นก่อนเริ่ม</p></div><span className="step-mark">⌕</span></article>
            <article><span className="step-number">02</span><div><h3>เปิดหน้าเล่น</h3><p>เกมทำงานในกรอบแยกจากหน้าเว็บหลัก</p></div><span className="step-mark">▣</span></article>
            <article><span className="step-number">03</span><div><h3>สนุกได้ทันที</h3><p>เล่นบนเบราว์เซอร์ ทั้งคอมพิวเตอร์และมือถือ</p></div><span className="step-mark">✦</span></article>
          </div>
        </section>
      </section>
    </main>
  );
}
