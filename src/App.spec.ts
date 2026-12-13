import { createHead } from "@unhead/vue/client";
import { createHead as createServerHead, renderSSRHead } from "@unhead/vue/server";
import { mount } from "@vue/test-utils";
import type { Plugin } from "vue";
import { describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import App from "./App.vue";

function mountApp(locale: "en" | "pl" = "pl", head: Plugin = createHead()) {
  window.localStorage.clear();
  const i18n = createI18n({
    legacy: false,
    locale,
    messages: { en: {}, pl: {} },
  });

  return mount(App, {
    global: {
      plugins: [i18n, head],
      stubs: {
        "router-view": true,
        RouterLink: {
          props: ["to"],
          template: '<a :href="to"><slot /></a>',
        },
      },
    },
  });
}

describe("document language", () => {
  it.each(["pl", "en"] as const)("prerenders <html lang> as %s", async (locale) => {
    const head = createServerHead();
    mountApp(locale, head);

    const { htmlAttrs } = await renderSSRHead(head);

    expect(htmlAttrs).toContain(`lang="${locale}"`);
  });
});

describe("analytics consent", () => {
  it("keeps the banner out of the page heading outline", () => {
    const wrapper = mountApp();
    const consent = wrapper.get('[role="region"]');

    expect(consent.find("h1, h2, h3").exists()).toBe(false);
    expect(wrapper.get(`#${consent.attributes("aria-labelledby")}`).text()).toBe("Ty decydujesz o danych");
    expect(consent.get(".consent-privacy").attributes("href")).toBe("/privacy");
    expect(mountApp("en").get(".consent-privacy").attributes("href")).toBe("/en/privacy");
  });

  it("offers clear consent choices and stores a decline", async () => {
    const wrapper = mountApp();
    const consent = wrapper.get('[role="region"][aria-describedby="analytics-consent-description"]');

    expect(consent.text()).toContain("Ty decydujesz o danych");
    expect(consent.text()).toContain("Odrzuć analitykę");
    expect(consent.text()).toContain("Zezwól na analitykę");

    await consent.get("button").trigger("click");

    expect(window.localStorage.getItem("just-bread-analytics-consent")).toBe("denied");
    expect(wrapper.find('[role="region"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it("renders the consent choices in English", () => {
    const wrapper = mountApp("en");

    expect(wrapper.text()).toContain("Your choice, your data");
    expect(wrapper.text()).toContain("Decline analytics");
    expect(wrapper.text()).toContain("Allow analytics");
    wrapper.unmount();
  });

  it("keeps the consent banner usable when localStorage is unavailable", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Storage is unavailable");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage is unavailable");
    });
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const wrapper = mountApp();
    expect(wrapper.find('[role="region"]').exists()).toBe(true);

    await wrapper.get(".consent-decline").trigger("click");

    expect(wrapper.find('[role="region"]').exists()).toBe(false);
    wrapper.unmount();
    vi.restoreAllMocks();
  });
});
