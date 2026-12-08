import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "PLAYROOM | ข่าวเกมและเกมเล่นบนเว็บ", template: "%s | PLAYROOM" },
  description: "อ่านข่าวเกมเข้าใหม่และบทความแนะนำ แล้วลองเล่นเกมบนคอมพิวเตอร์หรือมือถือได้ทันที",
  openGraph: {
    title: "PLAYROOM | ข่าวเกมและเกมเล่นบนเว็บ",
    description: "อ่านข่าวเกมเข้าใหม่และลองเล่นได้ทันที",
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
          <nav aria-label="เมนูหลัก">
            <Link className="header-cta" href="/news">ข่าวเกม <span aria-hidden="true">→</span></Link>
          </nav>
        </header>
        {children}
        <footer className="site-footer">
          <Link className="brand footer-brand" href="/"><span className="brand-mark">PR</span><span>PLAYROOM</span></Link>
          <p>ข่าวเกมและอัปเดตเกมใหม่</p>
          <span className="footer-note">© PLAYROOM</span>
        </footer>
      </body>
    </html>
  );
}
