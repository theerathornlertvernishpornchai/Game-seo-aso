import Image from "next/image";
import { TrackedLink } from "@/components/analytics";
import { ArticleViews } from "@/components/article-views";
import { Icon } from "@/components/icons";
import { trackingEvent } from "@/lib/analytics-server";
import { readArticleViews } from "@/lib/analytics-store";
import { formatNewsDate, getArticlePageTitle, type NewsArticle } from "@/lib/news";

type Props = {
  articles: readonly NewsArticle[];
  variant?: "grid" | "rail";
  views?: ReadonlyMap<number, number> | null;
};

export function NewsGrid({ articles, variant = "grid", views = readArticleViews(articles.map(({ id }) => id)) }: Props) {
  const Heading = variant === "rail" ? "h3" : "h2";
  return (
    <div className={variant === "rail" ? "news-rail" : "news-grid"}>
      {articles.map((article, index) => {
        const { id, cover, gameTitle, summary, publishedAt } = article;
        const isLeadingImage = variant === "grid" && index === 0;
        return (
          <article className={cover && cover.height > cover.width ? "news-card news-card-portrait" : "news-card"} key={id}>
            {cover && (
              <div className="news-card-media">
                <Image
                  className="news-card-cover" src={cover.url} width={cover.width} height={cover.height} alt="" unoptimized
                  loading={isLeadingImage ? "eager" : "lazy"} fetchPriority={isLeadingImage ? "high" : undefined}
                />
              </div>
            )}
            <div className="news-card-copy">
              <Heading id={`headline-${id}`}>{getArticlePageTitle(article)}</Heading>
              <p className="news-category">
                <span>{gameTitle}</span><time dateTime={publishedAt}>{formatNewsDate(publishedAt)}</time>
                <ArticleViews count={views ? views.get(id) ?? 0 : undefined} />
              </p>
              {variant === "grid" && summary && <p className="news-card-summary">{summary}</p>}
              <div className="news-card-action">
                <TrackedLink className="news-more" href={`/news/${id}`} aria-labelledby={`read-${id} headline-${id}`} event={trackingEvent({ kind: "article_click", articleId: id })}>
                  <span id={`read-${id}`}>อ่านข่าว</span> <Icon name="forward" />
                </TrackedLink>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
