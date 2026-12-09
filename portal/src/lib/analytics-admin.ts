import { createHash, timingSafeEqual } from "node:crypto";

export function adminEnabled() {
  return /^[a-f0-9]{64}$/.test(process.env.ANALYTICS_ADMIN_PASSWORD_SHA256 ?? "");
}

export function isAnalyticsAdmin(authorization: string | null) {
  const passwordHash = process.env.ANALYTICS_ADMIN_PASSWORD_SHA256;
  if (!passwordHash || !adminEnabled()) return false;
  const token = /^Basic ([a-z0-9+/=]{1,512})$/i.exec(authorization ?? "")?.[1];
  if (!token) return false;
  const credentials = Buffer.from(token, "base64").toString("utf8");
  if (!credentials.startsWith("admin:")) return false;
  const actualHash = createHash("sha256").update(credentials.slice(6)).digest();
  return timingSafeEqual(actualHash, Buffer.from(passwordHash, "hex"));
}
