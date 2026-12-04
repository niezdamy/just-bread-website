import { mount } from "@vue/test-utils";
import { createHead } from "@unhead/vue/client";
import { describe, expect, it } from "vitest";
import { createI18n } from "vue-i18n";
import Home from "./Home.vue";

function mountHome(locale: "en" | "pl" = "pl") {
  const i18n = createI18n({
    legacy: false,
    locale,
    messages: { en: {}, pl: {} },
  });

  return mount(Home, {
    global: {
      plugins: [i18n, createHead()],
      stubs: {
        DownloadButtons: true,
        NavigationBar: true,
        RouterLink: {
          props: ["to"],
          template: '<a :href="to"><slot /></a>',
        },
      },
    },
  });
}

describe("Home", () => {
  it("shows two calculator tiles and a separate recipe link in Polish", () => {
    const wrapper = mountHome();
    const calculators = wrapper.get('section[aria-labelledby="home-tools-heading"]');
    const recipes = wrapper.get('section[aria-labelledby="home-recipes-heading"]');

    expect(calculators.get('a[href="/hydration-calculator"]').text()).toContain("Otwórz kalkulator hydratacji");
    expect(calculators.get('a[href="/pizza-calculator"]').text()).toContain("Otwórz kalkulator pizzy");
    expect(calculators.text()).toContain("Kalkulator hydratacji ciasta");
    expect(calculators.text()).toContain("Kalkulator ciasta na pizzę neapolitańską");
    expect(calculators.find('a[href="/recipes"]').exists()).toBe(false);
    expect(recipes.get('a[href="/recipes"]').text()).toContain("Zobacz listę przepisów");
    expect(recipes.text()).toContain("Przepisy na domowe wypieki");
  });

  it("localizes both calculator tiles and the separate recipe link in English", () => {
    const wrapper = mountHome("en");
    const calculators = wrapper.get('section[aria-labelledby="home-tools-heading"]');
    const recipes = wrapper.get('section[aria-labelledby="home-recipes-heading"]');

    expect(calculators.get('a[href="/hydration-calculator"]').text()).toContain("Open the hydration calculator");
    expect(calculators.get('a[href="/pizza-calculator"]').text()).toContain("Open the pizza calculator");
    expect(calculators.find('a[href="/recipes"]').exists()).toBe(false);
    expect(recipes.get('a[href="/recipes"]').text()).toContain("Browse all recipes");
  });
});
