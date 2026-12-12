import { createHead, renderSSRHead } from "@unhead/vue/server";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { defineComponent } from "vue";
import { createI18n } from "vue-i18n";

import { useSeo } from "./useSeo";

async function renderHead(locale: "pl" | "en", image?: string) {
  const head = createHead();
  const Page = defineComponent({
    setup() {
      useSeo({ path: "/recipes/3", title: "Title", description: "Description", image });
      return () => null;
    },
  });

  mount(Page, {
    global: { plugins: [createI18n({ legacy: false, locale, messages: { pl: {}, en: {} } }), head] },
  });

  return (await renderSSRHead(head)).headTags;
}

describe("useSeo", () => {
  it("points canonical and og:url at the page in its own language", async () => {
    const english = await renderHead("en");

    expect(english).toContain('<link rel="canonical" href="https://justbread.app/en/recipes/3">');
    expect(english).toContain('<meta property="og:url" content="https://justbread.app/en/recipes/3">');
    expect(english).toContain('<meta property="og:locale" content="en_US">');
  });

  it("lists both languages and the Polish default as hreflang alternates", async () => {
    const polish = await renderHead("pl");

    expect(polish).toContain('hreflang="pl" href="https://justbread.app/recipes/3"');
    expect(polish).toContain('hreflang="en" href="https://justbread.app/en/recipes/3"');
    expect(polish).toContain('hreflang="x-default" href="https://justbread.app/recipes/3"');
  });

  it("uses an absolute social preview image, falling back to the shared one", async () => {
    expect(await renderHead("pl")).toContain('<meta property="og:image" content="https://justbread.app/og-image.jpg">');
    expect(await renderHead("pl", "/assets/bread.jpg")).toContain('content="https://justbread.app/assets/bread.jpg"');
    expect(await renderHead("pl")).toContain('<meta name="twitter:card" content="summary_large_image">');
  });
});
