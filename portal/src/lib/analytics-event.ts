export const articleEventKinds = ["article_view", "article_click", "demo_click"] as const;

export type AnalyticsEvent =
  | { kind: "site_view"; articleId: 0 }
  | { kind: typeof articleEventKinds[number]; articleId: number };

export type SignedEvent = AnalyticsEvent & { proof: string };
