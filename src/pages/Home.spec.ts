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
  it("shows the app home screen beside the final app introduction", () => {
    const wrapper = mountHome();
    const appSection = wrapper.get('section[aria-labelledby="home-app-heading"]');

    expect(appSection.get("#home-app-heading").text()).toContain("Just Bread to aplikacja stworzona");
    expect(appSection.find('img[alt="Ekran główny aplikacji Just Bread"]').exists()).toBe(true);
    expect(appSection.text()).toContain("Ekran główny aplikacji");
  });

  it("uses mobile-specific alignment and hides the bread banner until the desktop breakpoint", () => {
    const wrapper = mountHome();
    const heroButtons = wrapper.findAll("download-buttons-stub")[0];
    const banner = wrapper.get('img[alt="Domowy chleb na zakwasie"]');
    const finalButtons = wrapper.get('section[aria-labelledby="home-app-heading"] download-buttons-stub');

    expect(heroButtons.classes()).toEqual(expect.arrayContaining(["justify-center", "sm:justify-start"]));
    expect(banner.classes()).toEqual(expect.arrayContaining(["hidden", "sm:block"]));
    expect(finalButtons.element.parentElement?.classList.contains("justify-center")).toBe(true);
  });

  it("stacks the final app introduction on mobile without shrinking text or store badges", () => {
    const wrapper = mountHome();
    const appSection = wrapper.get('section[aria-labelledby="home-app-heading"]');
    const finalButtons = appSection.get("download-buttons-stub");

    expect(appSection.classes()).toEqual(expect.arrayContaining(["grid-cols-1"]));
    expect(appSection.html()).not.toMatch(/text-\[|text-xs|scale-75/);
    expect(finalButtons.classes()).not.toContain("scale-75");
  });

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

    expect(calculators.get('a[href="/en/hydration-calculator"]').text()).toContain("Open the hydration calculator");
    expect(calculators.get('a[href="/en/pizza-calculator"]').text()).toContain("Open the pizza calculator");
    expect(calculators.find('a[href="/en/recipes"]').exists()).toBe(false);
    expect(recipes.get('a[href="/en/recipes"]').text()).toContain("Browse all recipes");
  });

  it("keeps the welcome headline and extends it with what the app offers", () => {
    const heading = mountHome().get("h1");

    expect(heading.text()).toContain("Zdrowy i pyszny chleb");
    expect(heading.text()).toContain("Przepisy na domowe pieczywo i kalkulatory ciasta w jednej aplikacji");
  });

  it("links popular recipes from the home page in the page language", () => {
    const polish = mountHome().get('section[aria-labelledby="home-recipes-heading"]');
    const english = mountHome("en").get('section[aria-labelledby="home-recipes-heading"]');

    expect(polish.get('a[href="/recipes/3"]').text()).toBe("Szybki chleb drożdżowy");
    expect(english.get('a[href="/en/recipes/3"]').text()).toBe("Fast yeast bread");
  });
});
