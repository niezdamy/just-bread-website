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
});
