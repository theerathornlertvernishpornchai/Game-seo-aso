import Link from "next/link";
import { connection } from "next/server";
import { NewsGrid } from "@/components/news-grid";
import { getGameNews } from "@/lib/news";

export default async function Home() {
  await connection();
  const news = await getGameNews({ limit: 3 });

  return (
    <main>
      <section className="hero-wrap">
        <div className="hero-grid">
          <div className="hero-copy">
            <h1>อ่านข่าวเกม<br />แล้ว <em>ลองเล่น</em></h1>
            <p className="hero-description">ติดตามเกมเข้าใหม่และอัปเดตล่าสุด แล้วทดลองเล่นเกมที่สนใจจากในบทความ</p>
            <div className="hero-actions">
              <Link className="button button-lime" href="#latest-news">อ่านข่าวล่าสุด <span aria-hidden="true">↓</span></Link>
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
            <div className="hero-art-caption"><strong>ไก่ลุยตลาด</strong></div>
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
        <section className="how-section" id="how-it-works" aria-labelledby="how-title">
          <div className="how-intro">
            <p className="eyebrow">เล่นง่าย ไม่วุ่นวาย</p>
            <h2 id="how-title">เปิดเว็บ<br />แล้วเริ่มได้เลย</h2>
            <p>ข่าวที่มีเกมให้ทดลองจะมีปุ่มเล่นในบทความ</p>
          </div>
          <div className="how-steps">
            <article><span className="step-number">01</span><div><h3>เลือกข่าวที่สนใจ</h3><p>อ่านเรื่องเกมและดูภาพประกอบ</p></div><span className="step-mark">⌕</span></article>
            <article><span className="step-number">02</span><div><h3>กดทดลองเล่น</h3><p>เปิดเกมที่เกี่ยวข้องจากท้ายบทความ</p></div><span className="step-mark">▣</span></article>
            <article><span className="step-number">03</span><div><h3>สนุกได้ทันที</h3><p>เล่นบนเบราว์เซอร์ ทั้งคอมพิวเตอร์และมือถือ</p></div><span className="step-mark">✦</span></article>
          </div>
        </section>
      </section>
    </main>
  );
}
