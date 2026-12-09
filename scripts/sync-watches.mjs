#!/usr/bin/env node
/**
 * Zero-dependency Dual-Channel Watch Synchronizer (Node.js 20+)
 * Supports adapters: "csdn" | "web" | "github-release"
 *
 * Usage:
 *   node scripts/sync-watches.mjs --dry-run   # Validate sources & existing snapshots without network writes
 *   node scripts/sync-watches.mjs             # Fetch live sources, compute SHA-256, append new revisions if changed
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WATCH_DIR = path.resolve(__dirname, "..", "data", "watches");
const SOURCES_PATH = path.join(WATCH_DIR, "sources.json");
const INDEX_PATH = path.join(WATCH_DIR, "index.json");

const isDryRun = process.argv.includes("--dry-run");

function sha256(text) {
  return crypto.createHash("sha256").update(String(text || "").trim(), "utf8").digest("hex");
}

function stripHtmlToCleanText(html, adapter) {
  let body = String(html || "");

  // For CSDN articles, focus on #content_views or <article> when present
  if (adapter === "csdn") {
    const match = body.match(/<div[^>]*id=["']content_views["'][^>]*>([\s\S]*?)<\/article>/i) ||
                  body.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
    if (match) body = match[1];
  } else {
    const mainMatch = body.match(/<main[^>]*>([\s\S]*?)<\/main>/i) ||
                      body.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
    if (mainMatch) body = mainMatch[1];
  }

  return body
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, "\n# $1\n")
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "\n## $1\n")
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "\n## $1\n")
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1")
    .replace(/<(br|p|div|tr)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n");
}

async function fetchSourceSnapshot(src) {
  const headers = {
    "User-Agent": "DinoKR-TelemetryWatch/1.0 (+https://github.com/)"
  };

  if (src.adapter === "gitee-release") {
    if (!src.repo) return null;
    const apiUrl = `https://gitee.com/api/v5/repos/${src.repo}/releases/latest`;
    const res = await fetch(apiUrl, { headers });
    if (!res.ok) return null;
    const release = await res.json();
    if (!release || !release.tag_name) return null;
    const version = release.tag_name || release.name || "latest";
    const content = `# Release ${version}\n\n${String(release.body || "").trim()}`;
    return { version, note: `Gitee Release ${version}`, content };
  }

  if (src.adapter === "github-release") {
    if (!src.repo || src.repo.startsWith("your-org/")) {
      return null; // Placeholder repo; skip live network fetch until user configures real org/repo
    }
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const apiUrl = `https://api.github.com/repos/${src.repo}/releases/latest`;
    const res = await fetch(apiUrl, { headers });
    if (!res.ok) throw new Error(`GitHub API ${res.status} for ${src.repo}`);
    const release = await res.json();
    const version = release.tag_name || release.name || "latest";
    const content = `# Release ${version}\n\n${String(release.body || "").trim()}`;
    return {
      version,
      note: `GitHub Release ${version}`,
      content
    };
  }

  // Generic web / CSDN HTML adapter
  if (!src.url || src.url === "https://blog.csdn.net/" || src.url === "https://smartcar.cdstm.cn/") {
    return null; // Root placeholder URL; keep sample snapshot until specific article URL is configured
  }

  const res = await fetch(src.url, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${src.url}`);
  const html = await res.text();
  if (src.adapter === "csdn" && !/<(?:article\b|div[^>]*id=["']content_views["'])/i.test(html)) {
    throw new Error("CSDN article body missing");
  }
  const content = stripHtmlToCleanText(html, src.adapter);
  return {
    version: null, // auto-increment REV N
    note: "定时任务自动抓取更新",
    content
  };
}

function nowStamp() {
  const d = new Date();
  const iso = new Date(d.getTime() + 8 * 3600 * 1000).toISOString();
  return {
    date: iso.slice(0, 10),
    full: `${iso.slice(0, 10)} ${iso.slice(11, 16)}`
  };
}

async function main() {
  if (!fs.existsSync(SOURCES_PATH)) {
    throw new Error(`Missing sources config: ${SOURCES_PATH}`);
  }
  const sourcesDoc = JSON.parse(fs.readFileSync(SOURCES_PATH, "utf8"));
  const sources = (sourcesDoc.sources || []).filter((s) => s.enabled !== false);

  console.log(`[WATCH] Loaded ${sources.length} enabled watch targets (dryRun=${isDryRun})`);

  const indexItems = [];
  let updatedCount = 0;

  for (const src of sources) {
    const filePath = path.join(WATCH_DIR, `${src.id}.json`);
    let existing = fs.existsSync(filePath)
      ? JSON.parse(fs.readFileSync(filePath, "utf8"))
      : {
          id: src.id,
          channel: src.channel,
          group: src.group,
          adapter: src.adapter,
          title: src.title,
          sourceUrl: src.url,
          revisions: []
        };

    if (!isDryRun) {
      try {
        const fetched = src.monitor === false ? null : await fetchSourceSnapshot(src);
        if (fetched && fetched.content) {
          const latestRev = existing.revisions[0];
          const oldHash = latestRev ? sha256(latestRev.content) : "";
          const newHash = sha256(fetched.content);

          if (oldHash !== newHash) {
            const ts = nowStamp();
            const nextVersion = fetched.version || `REV ${existing.revisions.length + 1}`;
            if (latestRev?.kind === "guide") existing.revisions.shift();
            existing.revisions.unshift({
              version: nextVersion,
              timestamp: ts.full,
              note: fetched.note,
              content: fetched.content
            });
            // Keep most recent 15 revisions to stay lightweight
            existing.revisions = existing.revisions.slice(0, 15);
            fs.writeFileSync(filePath, JSON.stringify(existing, null, 2) + "\n", "utf8");
            updatedCount++;
            console.log(`  [+] Updated ${src.id} -> ${nextVersion}`);
          }
        }
      } catch (err) {
        console.warn(`  [!] Skipped ${src.id}: ${err.message}`);
      }
    } else {
      if (!Array.isArray(existing.revisions) || existing.revisions.length === 0) {
        throw new Error(`Snapshot ${src.id}.json has no revisions`);
      }
      console.log(`  [OK] Verified ${src.id} (${existing.channel}/${src.adapter}, ${existing.revisions.length} revisions)`);
    }

    const head = existing.revisions[0] || { version: "REV 1", timestamp: nowStamp().date };
    indexItems.push({
      id: src.id,
      channel: src.channel,
      group: src.group,
      adapter: src.adapter,
      title: src.title,
      updatedAt: String(head.timestamp || "").slice(0, 10),
      latestVersion: head.version,
      revisionsCount: existing.revisions.length
    });
  }

  if (!isDryRun) {
    const outIndex = {
      syncedAt: `${nowStamp().full} UTC+8`,
      items: indexItems
    };
    const previous = fs.existsSync(INDEX_PATH) ? JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) : {};
    if (updatedCount || JSON.stringify(previous.items) !== JSON.stringify(indexItems)) {
      fs.writeFileSync(INDEX_PATH, JSON.stringify(outIndex, null, 2) + "\n", "utf8");
    }
    console.log(`[WATCH] Sync finished. ${updatedCount} target(s) had new revisions.`);
  } else {
    console.log(`[WATCH] Dry-run verification passed for all ${indexItems.length} targets.`);
  }
}

main().catch((err) => {
  console.error("[WATCH ERROR]", err);
  process.exit(1);
});
