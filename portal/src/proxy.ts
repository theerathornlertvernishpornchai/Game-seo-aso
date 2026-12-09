import { NextResponse, type NextRequest } from "next/server";
import { adminEnabled, isAnalyticsAdmin } from "@/lib/analytics-admin";

export function proxy(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
  if (!adminEnabled()) return new Response(null, { status: 503, headers });
  if (!isAnalyticsAdmin(request.headers.get("authorization"))) {
    return new Response("Authentication required", {
      status: 401, headers: { ...headers, "WWW-Authenticate": 'Basic realm="Galaxsys Analytics", charset="UTF-8"' },
    });
  }
  return NextResponse.next({ headers });
}

export const config = { matcher: "/admin/:path*" };
