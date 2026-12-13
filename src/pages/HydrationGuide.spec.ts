import { createHead } from "@unhead/vue/client";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createI18n } from "vue-i18n";
import HydrationGuide from "./HydrationGuide.vue";

function mountGuide(locale: "pl" | "en") {
  return mount(HydrationGuide, {
    global: {
      plugins: [createI18n({ legacy: false, locale, messages: { pl: {}, en: {} } }), createHead()],
      stubs: {
        NavigationBar: true,
        RouterLink: {
          props: ["to"],
          template: '<a :href="to"><slot /></a>',
        },
      },
    },
  });
}

describe("HydrationGuide", () => {
  it("is fully translated into English", () => {
    const wrapper = mountGuide("en");

    expect(wrapper.get("h1").text()).toBe("Dough hydration – what is it?");
    expect(wrapper.findAll("tbody tr")).toHaveLength(5);
    expect(wrapper.text()).not.toMatch(/[ąęłśżźćń]/);
    expect(wrapper.get('a[href="/en/hydration-calculator"]').text()).toBe("Open the hydration calculator");
  });

  it("keeps the Polish guide and its photo previews", async () => {
    const wrapper = mountGuide("pl");

    expect(wrapper.get("h1").text()).toBe("Hydratacja ciasta – co to jest?");
    await wrapper.get('button[aria-label="Powiększ zdjęcie: Pizza z pomidorami i bazylią"]').trigger("click");
    expect(wrapper.get('[role="dialog"] img').attributes("alt")).toBe("Pizza z pomidorami i bazylią");
  });
});
