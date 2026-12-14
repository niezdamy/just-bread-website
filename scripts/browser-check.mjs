#!/usr/bin/env node
// Opens every page of a site in a real browser and fails if a page renders
// blank, throws, or shows a photo that did not load. Catches what file checks
// cannot: lazy-loaded images, client-side rendering, caching and redirects.
//
// Usage: node scripts/browser-check.mjs --url https://justbread.app
// Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.
/* global document, window -- code passed to page.evaluate runs in the browser */
import { chromium } from "playwright";

const args = process.argv.slice(2);
const urlFlag = args.indexOf("--url");
const siteUrl = (urlFlag === -1 ? "http://localhost:4173" : args[urlFlag + 1]).replace(/\/$/, "");

const sitemap = await fetch(`${siteUrl}/sitemap.xml`, { cache: "no-store" });
if (!sitemap.ok) throw new Error(`${siteUrl}/sitemap.xml returned HTTP ${sitemap.status}`);
const paths = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

async function checkPage(context, pagePath, label) {
  const page = await context.newPage();
  const problems = [];
  const log = [];

  page.on("pageerror", (error) => problems.push(`script error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console error: ${message.text()}`);
  });
  page.on("requestfailed", (request) => problems.push(`request failed: ${request.url()} (${request.failure()?.errorText})`));
  page.on("response", (response) => {
    const request = response.request();
    log.push(`${response.status()} ${request.resourceType()} ${response.url()}${response.fromServiceWorker() ? " (service worker)" : ""}`);
    if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`);
  });

  const response = await page.goto(siteUrl + pagePath, { waitUntil: "networkidle" });
  if (label === "reload") await page.reload({ waitUntil: "networkidle" });

  // Scroll through the page so lazy images start loading, then let them finish.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  });
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => [...document.images].every((image) => image.complete), null, { timeout: 15_000 }).catch(() => {});

  const result = await page.evaluate(() => ({
    textLength: document.body.innerText.trim().length,
    broken: [...document.images]
      .filter((image) => !image.complete || image.naturalWidth === 0)
      .map((image) => `${image.alt || "(no alt)"} → ${image.currentSrc || image.src}`),
    serviceWorker: Boolean(navigator.serviceWorker?.controller),
  }));

  if (!response?.ok()) problems.push(`page returned HTTP ${response?.status()}`);
  if (result.textLength < 50) problems.push(`page is blank (${result.textLength} characters of text)`);
  if (result.serviceWorker) problems.push("page is controlled by a service worker");
  result.broken.forEach((image) => problems.push(`image did not load: ${image}`));

  await page.close();
  return { problems, log, redirects: response?.request().redirectedFrom() ? "redirected" : "" };
}

let failures = 0;
for (const pagePath of paths) {
  for (const label of ["first visit", "reload"]) {
    // A fresh context per check, like a new incognito window.
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
    const { problems, log } = await checkPage(context, pagePath, label);
    await context.close();

    if (problems.length > 0) {
      failures += 1;
      console.error(`✗ ${pagePath} (${label})`);
      [...new Set(problems)].forEach((problem) => console.error(`    ${problem}`));
      console.error("    requests:");
      log.slice(0, 40).forEach((line) => console.error(`      ${line}`));
    } else {
      console.log(`✓ ${pagePath} (${label})`);
    }
  }
}

await browser.close();
if (failures > 0) {
  console.error(`\n${failures} page checks on ${siteUrl} failed.`);
  process.exit(1);
}
console.log(`\nAll ${paths.length} pages on ${siteUrl} render with every image loaded, on first visit and on reload.`);
