import { describe, expect, it } from "vitest";

import { routes } from "./router";
import { recipes } from "./recipes";
import { buildSitemap, sitemapPaths } from "./sitemap";

describe("sitemap", () => {
  it("lists every prerendered page, including recipes, but not redirects", () => {
    const paths = sitemapPaths(routes.map((route) => route.path), routes);

    expect(paths).toContain("/recipes");
    expect(paths).toContain("/pizza-calculator");
    for (const recipe of recipes) {
      expect(paths).toContain(`/recipes/${recipe.id}`);
    }
    expect(paths).not.toContain("/privacy-policy");
    expect(paths).toContain("/en");
    expect(paths).toContain("/en/recipes/3");
  });

  it("renders absolute URLs without a doubled slash", () => {
    const xml = buildSitemap("https://justbread.app/", ["/", "/recipes/3"]);

    expect(xml).toContain("<loc>https://justbread.app/</loc>");
    expect(xml).toContain("<loc>https://justbread.app/recipes/3</loc>");
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  });
});
