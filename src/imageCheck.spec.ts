import { describe, expect, it } from "vitest";
// @ts-expect-error -- plain ESM script shared with the CI image check, no type declarations
import { checkPageImages, collectImageUrls, detectImageType, imageProblem } from "../scripts/imageCheck.mjs";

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

  it("recognises images by their bytes, not their names", () => {
    expect(detectImageType(jpeg)).toBe("jpg");
    expect(detectImageType(avif)).toBe("avif");
    expect(detectImageType(html("<!DOCTYPE html><html>"))).toBeUndefined();
  });

  it("rejects missing files, HTML fallbacks and wrong content types", () => {
    const url = "https://justbread.app/assets/bread-800.jpg";

    expect(imageProblem({ url, status: 200, contentType: "image/jpeg", bytes: jpeg })).toBeUndefined();
    expect(imageProblem({ url, status: 404, bytes: new Uint8Array() })).toBe("HTTP 404");
    expect(imageProblem({ url, status: 200, contentType: "text/html", bytes: html("<!DOCTYPE html>") })).toMatch(/not an image/);
    expect(imageProblem({ url, status: 200, contentType: "image/jpeg", bytes: avif })).toMatch(/file is avif/);
    expect(imageProblem({ url, status: 200, contentType: "application/octet-stream", bytes: jpeg })).toMatch(/served as/);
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
