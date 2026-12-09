"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ComponentProps } from "react";
import type { SignedEvent } from "@/lib/analytics-event";

function sendEvent(event: SignedEvent | null) {
  if (!event) return;
  const body = JSON.stringify(event);
  if (!navigator.sendBeacon?.("/api/analytics", body)) {
    void fetch("/api/analytics", { method: "POST", body, keepalive: true }).catch(() => {});
  }
}

export function VisitTracker({ event }: { event: SignedEvent | null }) {
  const sent = useRef(false);

  useEffect(() => {
    if (!event) return;
    const trackVisiblePage = () => {
      if (sent.current || document.visibilityState !== "visible") return;
      sent.current = true;
      sendEvent(event);
    };
    trackVisiblePage();
    if (sent.current) return;
    document.addEventListener("visibilitychange", trackVisiblePage);
    return () => document.removeEventListener("visibilitychange", trackVisiblePage);
  }, [event]);

  return null;
}

export function SiteVisits({ event }: { event: SignedEvent | null }) {
  const pathname = usePathname();
  if (pathname !== "/" && pathname !== "/news" && !/^\/(?:games|play)\/[a-z0-9-]+$/.test(pathname)) return null;
  return <VisitTracker key={pathname} event={event} />;
}

type TrackedLinkProps = Omit<ComponentProps<typeof Link>, "onClick" | "onAuxClick"> & { event: SignedEvent | null };

export function TrackedLink({ event, ...props }: TrackedLinkProps) {
  return <Link {...props} onClick={() => sendEvent(event)} onAuxClick={(click) => {
    if (click.button === 1) sendEvent(event);
  }} />;
}
