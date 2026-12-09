import { createHmac, timingSafeEqual } from "node:crypto";
import { articleEventKinds, type AnalyticsEvent, type SignedEvent } from "@/lib/analytics-event";

function sign(event: AnalyticsEvent, key: string) {
  return createHmac("sha256", key).update(`${event.kind}:${event.articleId}`).digest();
}

export function trackingEvent(event: AnalyticsEvent): SignedEvent | null {
  const key = process.env.ANALYTICS_EVENT_KEY;
  if (!key || !process.env.ANALYTICS_DB_PATH) return null;
  return { ...event, proof: sign(event, key).toString("hex") };
}

export function parseTrackedEvent(value: unknown): AnalyticsEvent | null {
  if (!value || typeof value !== "object" || !("kind" in value) || !("articleId" in value) || !("proof" in value)) return null;
  const { kind, articleId, proof } = value;
  const key = process.env.ANALYTICS_EVENT_KEY;
  if (!key || typeof proof !== "string" || !/^[a-f0-9]{64}$/.test(proof)) return null;
  const articleKind = articleEventKinds.find((candidate) => candidate === kind);
  let event: AnalyticsEvent;
  if (kind === "site_view" && articleId === 0) {
    event = { kind, articleId };
  } else if (articleKind && typeof articleId === "number" && Number.isSafeInteger(articleId) && articleId > 0) {
    event = { kind: articleKind, articleId };
  } else {
    return null;
  }
  return timingSafeEqual(sign(event, key), Buffer.from(proof, "hex")) ? event : null;
}
