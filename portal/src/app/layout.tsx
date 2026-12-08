import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "PLAYROOM — เล่นเกมบนเว็บ", template: "%s | PLAYROOM" },
  description: "รวมเกมเบราว์เซอร์ที่เล่นได้ทันที เลือกเกมแล้วเริ่มสนุกได้บนคอมพิวเตอร์และมือถือ",
  openGraph: {
    title: "PLAYROOM — เล่นเกมบนเว็บ",
    description: "รวมเกมเบราว์เซอร์ที่เล่นได้ทันที",
    type: "website",
    locale: "th_TH",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>
        <header className="site-header">
          <Link className="brand" href="/" aria-label="PLAYROOM หน้าแรก">
            <span className="brand-mark">PR</span><span>PLAYROOM</span>
          </Link>
          <nav className="site-nav" aria-label="เมนูหลัก">
            <Link href="/#games">เกมทั้งหมด</Link>
            <Link href="/#how-it-works">วิธีเล่น</Link>
          </nav>
          <Link className="header-cta" href="/#games">เริ่มเล่น <span aria-hidden="true">＋</span></Link>
        </header>
        {children}
        <footer className="site-footer">
          <Link className="brand footer-brand" href="/"><span className="brand-mark">PR</span><span>PLAYROOM</span></Link>
          <p>เกมสั้น ๆ สำหรับช่วงพักของคุณ</p>
          <span className="footer-note">© PLAYROOM · เล่นบนเว็บได้ทันที</span>
        </footer>
      </body>
    </html>
  );
}
