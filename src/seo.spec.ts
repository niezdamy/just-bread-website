import { describe, expect, it } from "vitest";

import { absoluteUrl, localeFromPath, localePath, stripLocale } from "./seo";

describe("locale paths", () => {
  it.each([
    ["/", "pl", "/"],
    ["/", "en", "/en"],
    ["/recipes/3", "en", "/en/recipes/3"],
    ["/en/recipes/3", "pl", "/recipes/3"],
    ["/en", "pl", "/"],
    ["/en/faq", "en", "/en/faq"],
  ] as const)("maps %s to %s as %s", (path, locale, expected) => {
    expect(localePath(path, locale)).toBe(expected);
  });

  it("reads the language from the URL", () => {
    expect(localeFromPath("/en")).toBe("en");
    expect(localeFromPath("/en/recipes")).toBe("en");
    expect(localeFromPath("/recipes")).toBe("pl");
    // A Polish page whose path merely starts with "en" stays Polish.
    expect(localeFromPath("/english-bread")).toBe("pl");
    expect(stripLocale("/en")).toBe("/");
  });

  it("makes asset URLs absolute", () => {
    expect(absoluteUrl("/og-image.jpg")).toBe("https://justbread.app/og-image.jpg");
    expect(absoluteUrl("https://cdn.example/a.jpg")).toBe("https://cdn.example/a.jpg");
  });
});
