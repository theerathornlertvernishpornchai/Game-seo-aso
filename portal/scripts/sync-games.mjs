import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import AdmZip from "adm-zip";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const BASE = (process.env.NEWS_INTAKE_BASE_URL || "https://bluedragon-th.xyz").replace(/\/$/, "");
const KEY = process.env.NEWS_INTAKE_API_KEY;
const OUT = path.resolve("public", "games");
const WATCH = process.argv.includes("--watch");
const POLL_MS = 10 * 60 * 1000;
const MAX_FILES = 2_000;
const MAX_UNPACKED_BYTES = 100 * 1024 * 1024;

if (!KEY) {
  console.error("ตั้ง NEWS_INTAKE_API_KEY ใน portal/.env.local ก่อนซิงก์เกม");
  process.exit(1);
}

function safeSlug(slug) {
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("API ส่ง slug ที่ไม่ปลอดภัย");
  }
  return slug;
}

function safeArchivePath(value) {
  const normalized = String(value || "").replaceAll("\\", "/");
  if (!normalized) return "";
  if (normalized.startsWith("/") || /^[a-zA-Z]:/.test(normalized)) throw new Error("root_prefix ไม่ปลอดภัย");
  const parts = normalized.split("/").filter(Boolean);
  if (parts.includes("..")) throw new Error("root_prefix ไม่ปลอดภัย");
  return parts.filter((part) => part !== ".").join("/");
}

function safeEntryPath(entryName) {
  const normalized = String(entryName || "").replaceAll("\\", "/");
  if (!normalized || normalized.startsWith("/") || /^[a-zA-Z]:/.test(normalized)) {
    throw new Error(`ZIP entry ไม่ปลอดภัย: ${normalized.slice(0, 160) || "(empty)"}`);
  }
  const parts = normalized.split("/").filter(Boolean);
  if (parts.includes("..")) throw new Error(`ZIP entry ไม่ปลอดภัย: ${normalized.slice(0, 160)}`);
  return parts.filter((part) => part !== ".").join("/");
}

async function requestJson() {
  const response = await fetch(`${BASE}/v1/games?limit=100`, {
    headers: { "X-API-Key": KEY },
    redirect: "error",
  });
  if (!response.ok) {
    const error = new Error(`GET /v1/games ตอบ ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const payload = await response.json();
  if (!payload || !Array.isArray(payload.items)) throw new Error("รูปแบบรายการเกมจาก API ไม่ถูกต้อง");
  return payload.items;
}

async function downloadAndInstall(game) {
  const slug = safeSlug(game.slug);
  const sha256 = String(game.version?.sha256 || "").toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(sha256)) throw new Error(`${slug}: ค่า SHA-256 จาก API ไม่ถูกต้อง`);

  const targetDir = path.join(OUT, slug);
  const currentSha = await readFile(path.join(targetDir, ".sha256"), "utf8").catch(() => "");
  if (currentSha.trim() === sha256 && existsSync(path.join(targetDir, "index.html"))) {
    console.log(`ข้าม ${slug} v${game.version.version} (เวอร์ชันเดิม)`);
    return;
  }

  const base = new URL(BASE);
  const bundleUrl = new URL(game.bundle_url, base);
  const expectedPath = `/v1/games/${encodeURIComponent(slug)}/bundle`;
  if (bundleUrl.origin !== base.origin || bundleUrl.pathname !== expectedPath) {
    throw new Error(`${slug}: bundle_url ไม่ตรงกับ API ที่ตั้งไว้`);
  }

  const response = await fetch(bundleUrl, {
    headers: { "X-API-Key": KEY },
    redirect: "error",
  });
  if (!response.ok) {
    const error = new Error(`${slug}: ดาวน์โหลด bundle ตอบ ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const announcedSha = (response.headers.get("x-content-sha256") || "").toLowerCase();
  if (announcedSha !== sha256) throw new Error(`${slug}: header x-content-sha256 ไม่ตรงกับรายการเกม`);
  const archive = Buffer.from(await response.arrayBuffer());
  if (game.version.bytes && archive.byteLength !== game.version.bytes) {
    throw new Error(`${slug}: ขนาด ZIP ไม่ตรงกับข้อมูลจาก API`);
  }
  const actualSha = createHash("sha256").update(archive).digest("hex");
  if (actualSha !== sha256) throw new Error(`${slug}: SHA-256 ไม่ตรง ไม่ติดตั้งไฟล์`);

  const rootPrefix = safeArchivePath(game.version.root_prefix);
  const zip = new AdmZip(archive);
  const entries = zip.getEntries();
  if (entries.length > MAX_FILES) throw new Error(`${slug}: ZIP มีจำนวนไฟล์เกินขีดจำกัด`);
  const stageDir = path.join(OUT, `.${slug}.staging`);
  const backupDir = path.join(OUT, `.${slug}.previous`);
  let unpackedBytes = 0;
  await rm(stageDir, { recursive: true, force: true });
  await mkdir(stageDir, { recursive: true });

  try {
    for (const entry of entries) {
      const archivePath = safeEntryPath(entry.entryName);
      const entryPrefix = rootPrefix ? `${rootPrefix}/` : "";
      if (rootPrefix && archivePath !== rootPrefix && !archivePath.startsWith(entryPrefix)) continue;
      const relativePath = rootPrefix ? archivePath.slice(entryPrefix.length) : archivePath;
      if (!relativePath) continue;

      const unixMode = (entry.header.attr >>> 16) & 0o170000;
      if (unixMode === 0o120000) throw new Error(`${slug}: ZIP มี symbolic link`);

      const destination = path.resolve(stageDir, ...relativePath.split("/"));
      const stagePrefix = `${path.resolve(stageDir)}${path.sep}`;
      if (!destination.startsWith(stagePrefix)) throw new Error(`${slug}: path ใน ZIP ออกนอกโฟลเดอร์`);
      if (entry.isDirectory) {
        await mkdir(destination, { recursive: true });
        continue;
      }

      const data = entry.getData();
      unpackedBytes += data.byteLength;
      if (unpackedBytes > MAX_UNPACKED_BYTES || (game.version.unpacked_bytes && unpackedBytes > game.version.unpacked_bytes * 1.05)) {
        throw new Error(`${slug}: ขนาดไฟล์หลังแตก ZIP เกินที่ API แจ้ง`);
      }
      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(destination, data, { flag: "wx" });
    }

    const entryName = safeEntryPath(game.version.entry || "index.html");
    const gameEntry = path.resolve(stageDir, ...entryName.split("/"));
    if (!gameEntry.startsWith(`${path.resolve(stageDir)}${path.sep}`) || !existsSync(gameEntry)) {
      throw new Error(`${slug}: ไม่พบ entry ${entryName} ใน ZIP`);
    }
    await writeFile(path.join(stageDir, ".sha256"), sha256, { flag: "wx" });

    await rm(backupDir, { recursive: true, force: true });
    const hasCurrent = existsSync(targetDir);
    if (hasCurrent) await rename(targetDir, backupDir);
    try {
      await rename(stageDir, targetDir);
    } catch (error) {
      if (hasCurrent && existsSync(backupDir)) await rename(backupDir, targetDir);
      throw error;
    }
    await rm(backupDir, { recursive: true, force: true });
    console.log(`ติดตั้ง ${slug} v${game.version.version}`);
  } catch (error) {
    await rm(stageDir, { recursive: true, force: true });
    throw error;
  }
}

async function syncGames() {
  const items = await requestJson();
  const wanted = new Set();
  for (const game of items) {
    const slug = safeSlug(game.slug);
    if (wanted.has(slug)) throw new Error(`API ส่ง slug ซ้ำ: ${slug}`);
    wanted.add(slug);
  }

  await mkdir(OUT, { recursive: true });
  for (const game of items) await downloadAndInstall(game);

  // Only remove old installs after a successful, complete sync.
  const local = await readdir(OUT, { withFileTypes: true });
  for (const entry of local) {
    if (entry.isDirectory() && !entry.name.startsWith(".") && !wanted.has(entry.name)) {
      await rm(path.join(OUT, entry.name), { recursive: true, force: true });
      console.log(`นำ ${entry.name} ออก (ไม่อยู่ในรายการเผยแพร่)`);
    }
  }
  console.log(`ซิงก์เสร็จ: ${items.length} เกม`);
}

async function main() {
  if (!WATCH) return syncGames();
  console.log("เริ่ม sync เกมทุก 10 นาที กด Ctrl+C เพื่อหยุด");
  let stopping = false;
  process.once("SIGINT", () => { stopping = true; });
  process.once("SIGTERM", () => { stopping = true; });
  while (!stopping) {
    try {
      await syncGames();
    } catch (error) {
      console.error(`sync ไม่สำเร็จ: ${error.message}`);
      if (error.status === 401 || error.status === 403) {
        console.error("หยุด sync: ตรวจ API key และสิทธิ์ consumer แล้วเริ่มใหม่");
        process.exitCode = 1;
        return;
      }
    }
    if (!stopping) await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
}

main().catch((error) => {
  console.error(`sync ไม่สำเร็จ: ${error.message}`);
  process.exitCode = 1;
});
