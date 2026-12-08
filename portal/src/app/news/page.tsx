import type { Metadata } from "next";
import { NewsGrid } from "@/components/news-grid";
import { newsArticles } from "@/lib/news";

export const metadata: Metadata = {
  title: "ข่าวเกม",
  description: "อ่านข่าวเกมเข้าใหม่และบทความแนะนำเกมที่ลองเล่นได้บน PLAYROOM",
};

export default function NewsPage() {
  return (
    <main className="content-shell news-index">
      <h1>ข่าวเกม</h1>
      <p>เกมเข้าใหม่และเรื่องน่าอ่านก่อนกดเล่น</p>
      <NewsGrid articles={newsArticles} />
    </main>
  );
}
