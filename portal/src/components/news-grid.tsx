import Link from "next/link";
import Image from "next/image";
import type { NewsArticle } from "@/lib/news";

export function NewsGrid({ articles }: { articles: readonly NewsArticle[] }) {
  return (
    <div className="news-grid">
      {articles.map(({ id, cover, gameTitle, title, summary }) => (
        <article className="news-card" key={id}>
          {cover && (
            <Image className="news-card-cover" src={cover.url} width={cover.width} height={cover.height} alt="" unoptimized />
          )}
          <p className="news-category">{gameTitle}</p>
          <h3 id={`headline-${id}`}>{title}</h3>
          {summary && <p>{summary}</p>}
          <Link className="news-more" href={`/news/${id}`} aria-labelledby={`read-${id} headline-${id}`}>
            <span id={`read-${id}`}>อ่านข่าว</span> <span aria-hidden="true">→</span>
          </Link>
        </article>
      ))}
    </div>
  );
}
