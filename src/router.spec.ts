import { describe, expect, it } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";

import { routes } from "./router";

describe("routes", () => {
  it("redirects the legacy /privacy-policy URL to /privacy", async () => {
    const router = createRouter({ history: createMemoryHistory(), routes });

    await router.push("/privacy-policy");

    expect(router.currentRoute.value.path).toBe("/privacy");
    expect(router.currentRoute.value.redirectedFrom?.path).toBe("/privacy-policy");
  });

  it("serves every page in Polish at the root and in English under /en", () => {
    const paths = routes.map((route) => route.path);

    for (const path of ["/", "/recipes", "/recipes/3", "/pizza-calculator", "/hydration-guide", "/faq"]) {
      expect(paths).toContain(path);
      expect(paths).toContain(path === "/" ? "/en" : `/en${path}`);
    }
  });

  it("switches the app language from the URL", async () => {
    const router = createRouter({ history: createMemoryHistory(), routes });

    await router.push("/en/recipes/3");

    expect(router.currentRoute.value.meta.locale).toBe("en");
    await router.push("/recipes/3");
    expect(router.currentRoute.value.meta.locale).toBe("pl");
  });
});
