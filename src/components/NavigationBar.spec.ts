import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import NavigationBar from "./NavigationBar.vue";

const currentPath = { value: "/" };

vi.mock("vue-router", () => ({
  useRoute: () => ({
    get path() {
      return currentPath.value;
    },
  }),
}));

function mountNav(path: string) {
  currentPath.value = path;
  const i18n = createI18n({ legacy: false, locale: "en", messages: { en: {}, pl: {} } });

  return mount(NavigationBar, {
    global: {
      plugins: [i18n],
      stubs: {
        RouterLink: {
          props: ["to"],
          template: '<a :href="to"><slot /></a>',
        },
      },
    },
  });
}

describe("NavigationBar", () => {
  it("marks the current page with an underline and aria-current instead of a heavier weight", () => {
    const wrapper = mountNav("/faq");
    const current = wrapper.get('a[href="/faq"]');
    const other = wrapper.get('a[href="/contact"]');

    expect(current.attributes("aria-current")).toBe("page");
    expect(current.get("p").classes()).toContain("underline");
    expect(other.attributes("aria-current")).toBeUndefined();
    expect(other.get("p").classes()).not.toContain("underline");
    expect(wrapper.html()).not.toContain("font-bold");
  });

  it("keeps Recipes marked on a recipe detail page", () => {
    const wrapper = mountNav("/recipes/focaccia");

    expect(wrapper.get('a[href="/recipes"]').attributes("aria-current")).toBe("page");
    expect(wrapper.get('a[href="/"]').attributes("aria-current")).toBeUndefined();
  });
});
