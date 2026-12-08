import { ImageResponse } from "next/og";
import { siteName, socialImage } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#102821", color: "#f3f5ef", padding: "88px" }}>
      <div style={{ display: "flex", width: 94, height: 94, borderRadius: 24, background: "#b9fa69", color: "#102821", alignItems: "center", justifyContent: "center", fontSize: 64, fontWeight: 700 }}>G</div>
      <div style={{ fontSize: 130, fontWeight: 700, letterSpacing: -6 }}>{siteName}</div>
      <div style={{ color: "#b9fa69", fontSize: 37 }}>Game news &amp; playable demos</div>
    </div>
  ), { width: socialImage.width, height: socialImage.height });
}
