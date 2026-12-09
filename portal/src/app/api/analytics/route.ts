import { parseTrackedEvent } from "@/lib/analytics-server";
import { recordEvent } from "@/lib/analytics-store";
import { siteUrl } from "@/lib/site";

const responseHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  const requestUrl = new URL(request.url);
  const localOrigin = `${requestUrl.protocol}//${request.headers.get("host") ?? requestUrl.host}`;
  // Same-origin beacons with a text body can omit Origin. Fetch Metadata still identifies their source.
  const allowedOrigin = !origin ? fetchSite === "same-origin" : process.env.NODE_ENV === "production"
    ? origin === siteUrl || origin === "https://www.galaxsys.asia"
    : origin === localOrigin;

  if (!allowedOrigin || (fetchSite && fetchSite !== "same-origin")) {
    return new Response(null, { status: 403, headers: responseHeaders });
  }
  if (Number(request.headers.get("content-length")) > 512) {
    return new Response(null, { status: 413, headers: responseHeaders });
  }

  let payload: unknown;
  try {
    const body = await request.text();
    if (body.length > 512) return new Response(null, { status: 413, headers: responseHeaders });
    payload = JSON.parse(body);
  } catch {
    return new Response(null, { status: 400, headers: responseHeaders });
  }
  const event = parseTrackedEvent(payload);
  if (!event) return new Response(null, { status: 400, headers: responseHeaders });

  try {
    recordEvent(event);
    return new Response(null, { status: 204, headers: responseHeaders });
  } catch (error) {
    console.error("Unable to record analytics event", error);
    return new Response(null, { status: 503, headers: responseHeaders });
  }
}
