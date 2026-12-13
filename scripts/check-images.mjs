#!/usr/bin/env node
// Usage:
//   node scripts/check-images.mjs                 checks the prerendered pages in dist/
//   node scripts/check-images.mjs --url <site>    checks the live site, page list from its sitemap.xml
import fs from "node:fs/promises";
import path from "node:path";
import { checkPageImages } from "./imageCheck.mjs";

const args = process.argv.slice(2);
const urlFlag = args.indexOf("--url");
const liveSite = urlFlag === -1 ? undefined : args[urlFlag + 1];
const siteUrl = (liveSite ?? process.env.VITE_SITE_URL ?? "https://justbread.app").replace(/\/$/, "");
const distDir = path.resolve(import.meta.dirname, "..", "dist");

async function fetchResponse(url, attempt = 1) {
  try {
    const response = await fetch(url, { cache: "no-store", redirect: "follow" });
    if (response.status >= 500 && attempt < 3) return fetchResponse(url, attempt + 1);
    return {
      status: response.status,
      contentType: response.headers.get("content-type") ?? "",
      bytes: new Uint8Array(await response.arrayBuffer()),
    };
  } catch (error) {
    if (attempt < 3) return fetchResponse(url, attempt + 1);
    throw error;
  }
}

async function readDistFile(url) {
  const { pathname } = new URL(url);
  const file = path.join(distDir, decodeURIComponent(pathname));
  if (!file.startsWith(distDir + path.sep)) return { status: 404, bytes: new Uint8Array() };
  try {
    return { status: 200, bytes: new Uint8Array(await fs.readFile(file)) };
  } catch {
    return { status: 404, bytes: new Uint8Array() };
  }
}

async function distPages() {
  const files = (await fs.readdir(distDir, { recursive: true })).filter((file) => file.endsWith(".html"));
  return Promise.all(
    files.map(async (file) => ({
      path: "/" + file.split(path.sep).join("/").replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, ""),
      html: await fs.readFile(path.join(distDir, file), "utf8"),
    })),
  );
}

async function livePages() {
  const sitemap = await fetchResponse(`${siteUrl}/sitemap.xml`);
  if (sitemap.status !== 200) throw new Error(`${siteUrl}/sitemap.xml returned HTTP ${sitemap.status}`);
  const locations = [...new TextDecoder().decode(sitemap.bytes).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]).pathname,
  );
  return Promise.all(
    locations.map(async (pagePath) => {
      const page = await fetchResponse(siteUrl + pagePath);
      if (page.status !== 200) throw new Error(`${siteUrl + pagePath} returned HTTP ${page.status}`);
      return { path: pagePath, html: new TextDecoder().decode(page.bytes) };
    }),
  );
}

const pages = liveSite ? await livePages() : await distPages();
const siteHost = new URL(siteUrl).host;
const { checked, problems } = await checkPageImages({
  pages,
  siteUrl,
  // The build check stays offline: it reads our own files from dist/ and leaves
  // third-party images (store badges) to the live check.
  include: (url) => liveSite !== undefined || new URL(url).host === siteHost,
  load: (url) => (liveSite ? fetchResponse(url) : readDistFile(url)),
});

const target = liveSite ?? "dist/";
if (problems.length > 0) {
  console.error(`✗ ${problems.length} of ${checked} images on ${pages.length} pages of ${target} are broken:`);
  for (const { url, problem, pages: usedOn } of problems) {
    console.error(`  ${url}\n    ${problem}\n    used on: ${usedOn.slice(0, 5).join(", ")}${usedOn.length > 5 ? ", …" : ""}`);
  }
  process.exit(1);
}

console.log(`✓ All ${checked} images on ${pages.length} pages of ${target} load as images.`);
