import { Icon } from "@/components/icons";

const formatCount = new Intl.NumberFormat("th-TH");

export function ArticleViews({ count }: { count: number | undefined }) {
  if (count === undefined) return null;

  return (
    <span className="article-views">
      <Icon name="eye" />
      <span className="sr-only">เปิดอ่าน</span>
      <span>{formatCount.format(count)} ครั้ง</span>
    </span>
  );
}
