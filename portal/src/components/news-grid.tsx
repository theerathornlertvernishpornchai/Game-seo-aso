import Link from "next/link";
import type { NewsArticle } from "@/lib/news";

export function NewsGrid({ articles }: { articles: readonly NewsArticle[] }) {
  return (
    <div className="news-grid">
      {articles.map((article) => (
        <article className="news-card" key={article.slug}>
          <p className="news-category">{article.category} · {article.gameTitle}</p>
          <h3><Link href={`/news/${article.slug}`}>{article.title}</Link></h3>
          <p>{article.summary}</p>
        </article>
      ))}
    </div>
  );
}
