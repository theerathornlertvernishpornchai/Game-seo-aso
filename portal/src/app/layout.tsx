import type { Metadata } from "next";
import Link from "next/link";
import { SiteVisits } from "@/components/analytics";
import { BrandMark, Icon } from "@/components/icons";
import { trackingEvent } from "@/lib/analytics-server";
import { siteDescription, siteName, siteUrl, socialImage } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: { default: `${siteName} | ข่าวเกมและทดลองเล่นบนเว็บ`, template: `%s | ${siteName}` },
  description: siteDescription,
  openGraph: {
    siteName,
    title: `${siteName} | ข่าวเกมและทดลองเล่นบนเว็บ`,
    description: siteDescription,
    type: "website",
    locale: "th_TH",
    images: [socialImage],
  },
  twitter: { card: "summary_large_image", title: siteName, description: siteDescription, images: [socialImage.url] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>
        <SiteVisits event={trackingEvent({ kind: "site_view", articleId: 0 })} />
        <a className="skip-link" href="#main-content">ข้ามไปเนื้อหา</a>
        <header className="site-header">
          <Link className="brand" href="/" aria-label={`${siteName} หน้าแรก`}>
            <BrandMark /><span>{siteName}</span>
          </Link>
          <nav className="site-nav" aria-label="เมนูหลัก">
            <Link className="nav-home" href="/">หน้าแรก</Link>
            <Link className="nav-news" href="/news">ข่าวเกม <Icon name="forward" /></Link>
          </nav>
        </header>
        {children}
        <footer className="site-footer">
          <Link className="brand footer-brand" href="/"><BrandMark /><span>{siteName}</span></Link>
          <Link href="/news">ข่าวเกมทั้งหมด</Link>
          <small>© {siteName}</small>
        </footer>
      </body>
    </html>
  );
}
