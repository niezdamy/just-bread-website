import { flushPromises, mount } from "@vue/test-utils";
import { createHead } from "@unhead/vue/client";
import { createHead as createServerHead, renderSSRHead } from "@unhead/vue/server";
import type { Plugin } from "vue";
import { describe, expect, it } from "vitest";
import { createI18n } from "vue-i18n";
import RecipeDetail from "./RecipeDetail.vue";

function mountRecipeDetail(head: Plugin = createHead()) {
  const i18n = createI18n({
    legacy: false,
    locale: "pl",
    messages: { pl: {} },
  });

  return mount(RecipeDetail, {
    props: { recipeId: 5 },
    global: {
      plugins: [i18n, head],
      stubs: {
        NavigationBar: true,
        RouterLink: true,
      },
    },
  });
}

describe("RecipeDetail", () => {
  it("publishes schema.org Recipe data and step anchors for search engines", async () => {
    const head = createServerHead();
    const wrapper = mountRecipeDetail(head);

    const { headTags } = await renderSSRHead(head);
    const json = headTags.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)?.[1];
    const data = JSON.parse(json ?? "{}");

    expect(data["@type"]).toBe("Recipe");
    expect(data.url).toBe("https://justbread.app/recipes/5");
    expect(data.image[0]).toMatch(/^https:\/\/justbread\.app\//);
    expect(data.recipeInstructions.length).toBeGreaterThan(0);
    for (const step of data.recipeInstructions) {
      const anchor = step.url.split("#")[1];
      expect(wrapper.find(`#${anchor}`).exists()).toBe(true);
    }
  });

  it("opens a full-size photo preview and closes it with Escape", async () => {
    const wrapper = mountRecipeDetail();
    const photoButton = wrapper.get('button[aria-label="Powiększ zdjęcie 1"]');

    await photoButton.trigger("click");
    await flushPromises();

    expect(wrapper.get('[role="dialog"]').attributes("aria-modal")).toBe("true");
    expect(wrapper.get('[role="dialog"] img').attributes("alt")).toContain("zdjęcie 1");

    const tabEvent = new KeyboardEvent("keydown", { key: "Tab", cancelable: true });
    window.dispatchEvent(tabEvent);
    expect(tabEvent.defaultPrevented).toBe(true);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await wrapper.vm.$nextTick();

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });

  it("closes the photo preview when its backdrop is clicked", async () => {
    const wrapper = mountRecipeDetail();

    await wrapper.get('button[aria-label="Powiększ zdjęcie 1"]').trigger("click");
    await wrapper.get('[role="dialog"]').trigger("click");

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });

  it("closes the photo preview from the visible close button", async () => {
    const wrapper = mountRecipeDetail();

    await wrapper.get('button[aria-label="Powiększ zdjęcie 1"]').trigger("click");
    const closeButton = wrapper.get('[role="dialog"] button[aria-label="Zamknij podgląd zdjęcia"]');
    expect(closeButton.find("svg").exists()).toBe(true);

    await closeButton.trigger("click");

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  });
});
