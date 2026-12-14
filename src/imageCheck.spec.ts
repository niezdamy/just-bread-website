import { describe, expect, it } from "vitest";
import {
  assetProblem,
  checkPageImages,
  collectAssetUrls,
  collectImageUrls,
  detectImageType,
  imageProblem,
} from "../scripts/imageCheck.mjs";

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);
const avif = new Uint8Array([0, 0, 0, 0x1c, ...new TextEncoder().encode("ftypavif"), 0, 0]);
const html = (text: string) => new TextEncoder().encode(text);

describe("image check", () => {
  it("collects img, picture source and social preview URLs", () => {
    const urls = collectImageUrls(`
      <meta property="og:image" content="https://justbread.app/assets/og.jpg">
      <picture>
        <source type="image/avif" srcset="/assets/a-800.avif 800w, /assets/a-1400.avif 1400w" sizes="100vw">
        <img src="/assets/a-1400.jpg" srcset="/assets/a-800.jpg 800w, /assets/a-1400.jpg 1400w" alt="">
      </picture>
      <img src="data:image/gif;base64,R0lGOD" alt="">`);

    expect(urls.sort()).toEqual([
      "/assets/a-1400.avif",
      "/assets/a-1400.jpg",
      "/assets/a-800.avif",
      "/assets/a-800.jpg",
      "https://justbread.app/assets/og.jpg",
    ]);
  });

  it("collects the scripts and stylesheets a page needs to render", () => {
    const urls = collectAssetUrls(`
      <link rel="stylesheet" href="/assets/app.css">
      <link rel="modulepreload" crossorigin href="/assets/chunk.js">
      <link rel="canonical" href="https://justbread.app/recipes">
      <script type="module" crossorigin src="/assets/app.js"></script>
      <script type="application/ld+json">{}</script>`);

    expect(urls.sort()).toEqual(["/assets/app.css", "/assets/app.js", "/assets/chunk.js"]);
  });

  it("rejects an empty 200 response and content that differs from the build", () => {
    const built = new TextEncoder().encode("console.log(1)");

    expect(assetProblem({ status: 200, bytes: built, expected: built })).toBeUndefined();
    expect(assetProblem({ status: 200, bytes: new Uint8Array() })).toBe("empty response (HTTP 200 with no content)");
    expect(assetProblem({ status: 200, bytes: built.subarray(0, 5), expected: built })).toMatch(/differs from the build/);
  });

  it("recognises images by their bytes, not their names", () => {
    expect(detectImageType(jpeg)).toBe("jpg");
    expect(detectImageType(avif)).toBe("avif");
    expect(detectImageType(html("<!DOCTYPE html><html>"))).toBeUndefined();
  });

  it("rejects missing files, HTML fallbacks and wrong content types", () => {
    const url = "https://justbread.app/assets/bread-800.jpg";

    expect(imageProblem({ url, status: 200, contentType: "image/jpeg", bytes: jpeg })).toBeUndefined();
    expect(imageProblem({ url, status: 404, bytes: new Uint8Array() })).toBe("HTTP 404");
    expect(imageProblem({ url, status: 200, contentType: "image/jpeg", bytes: new Uint8Array() })).toMatch(/empty response/);
    expect(imageProblem({ url, status: 200, contentType: "text/html", bytes: html("<!DOCTYPE html>") })).toMatch(/not an image/);
    expect(imageProblem({ url, status: 200, contentType: "image/jpeg", bytes: avif })).toMatch(/file is avif/);
    expect(imageProblem({ url, status: 200, contentType: "application/octet-stream", bytes: jpeg })).toMatch(/served as/);
  });

  it("checks every variant, because the CDN caches each encoding separately", async () => {
    const result = await checkPageImages({
      siteUrl: "https://justbread.app",
      pages: [{ path: "/recipes", html: '<script type="module" src="/assets/app.js"></script>' }],
      variants: ["identity", "gzip, deflate, br"],
      load: async (_url: string, encoding: string) => ({
        status: 200,
        bytes: encoding === "identity" ? new Uint8Array() : html("console.log(1)"),
      }),
    });

    expect(result.problems).toEqual([
      {
        url: "https://justbread.app/assets/app.js",
        problem: "empty response (HTTP 200 with no content) [identity]",
        pages: ["/recipes"],
      },
    ]);
  });

  it("reports each broken image once, with the pages that use it", async () => {
    const page = '<img src="/assets/ok.jpg"><img src="/assets/missing.jpg">';
    const result = await checkPageImages({
      siteUrl: "https://justbread.app",
      pages: [
        { path: "/recipes", html: page },
        { path: "/en/recipes", html: page },
      ],
      load: async (url: string) =>
        url.endsWith("ok.jpg")
          ? { status: 200, contentType: "image/jpeg", bytes: jpeg }
          : { status: 404, bytes: new Uint8Array() },
    });

    expect(result.checked).toBe(2);
    expect(result.problems).toEqual([
      { url: "https://justbread.app/assets/missing.jpg", problem: "HTTP 404", pages: ["/recipes", "/en/recipes"] },
    ]);
  });
});
