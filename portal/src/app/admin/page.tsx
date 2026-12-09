import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isAnalyticsAdmin } from "@/lib/analytics-admin";
import { readAnalytics } from "@/lib/analytics-store";
import { getArticlePageTitle, getGameNews } from "@/lib/news";

export const metadata: Metadata = { title: "สถิติเข้าชม", robots: { index: false, follow: false } };

const periods = [7, 30, 90];
const format = new Intl.NumberFormat("th-TH");

export default async function AnalyticsAdmin({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  if (!isAnalyticsAdmin((await headers()).get("authorization"))) notFound();

  const { days: value } = await searchParams;
  const days = periods.find((period) => value === String(period)) ?? 7;
  const [stats, news] = await Promise.all([readAnalytics(days), getGameNews({ limit: 100 })]);
  const published = news?.articles ?? [];
  const titles = new Map(published.map((article) => [article.id, getArticlePageTitle(article)]));
  const countedIds = new Set(stats.articles.map(({ id }) => id));
  const rows = [...stats.articles, ...published.filter(({ id }) => !countedIds.has(id)).map(({ id }) => ({
    id, views: 0, clicks: 0, demos: 0,
  }))];
  const totals = [
    { label: "เปิดหน้าเว็บ", value: stats.siteViews },
    { label: "เปิดอ่านข่าว", value: stats.articleViews },
    { label: "คลิกเข้าข่าว", value: stats.articleClicks },
    { label: "คลิกทดลองเล่น", value: stats.demoClicks },
  ];

  return (
    <main id="main-content" className="page-width content-shell analytics-dashboard">
      <header className="index-heading">
        <h1>สถิติเข้าชม</h1>
        <p>ยอดรวมตามเวลาไทย นับแต่ละครั้งที่เปิดหรือคลิก รวมการเข้าซ้ำ</p>
      </header>
      <nav className="analytics-periods" aria-label="ช่วงเวลา">
        {periods.map((period) => (
          <Link key={period} href={period === 7 ? "/admin" : `/admin?days=${period}`} aria-current={period === days ? "page" : undefined}>
            {period} วัน
          </Link>
        ))}
      </nav>
      <dl className="analytics-totals">
        {totals.map((metric) => <div key={metric.label}><dt>{metric.label}</dt><dd>{format.format(metric.value)}</dd></div>)}
      </dl>
      <section aria-labelledby="analytics-articles">
        <h2 id="analytics-articles">ยอดแยกตามข่าว</h2>
        {rows.length ? (
          <div className="analytics-table-wrap" role="region" aria-labelledby="analytics-articles" tabIndex={0}>
            <table className="analytics-table">
              <thead><tr><th scope="col">ข่าว</th><th scope="col">เปิดอ่าน</th><th scope="col">คลิกเข้าข่าว</th><th scope="col">ทดลองเล่น</th></tr></thead>
              <tbody>
                {rows.map(({ id, views, clicks, demos }) => (
                  <tr key={id}>
                    <th scope="row"><Link href={`/news/${id}`}>{titles.get(id) ?? `ข่าว #${id}`}</Link></th>
                    <td>{format.format(views)}</td><td>{format.format(clicks)}</td><td>{format.format(demos)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p>ยังไม่มีข้อมูลข่าวในช่วงเวลานี้</p>}
      </section>
    </main>
  );
}
