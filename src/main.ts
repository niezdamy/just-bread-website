import { createI18n } from "vue-i18n";
import { ViteSSG } from "vite-ssg";

import "./style.css";
import App from "./App.vue";

import en from "./locales/en.json";
import pl from "./locales/pl.json";

import { capturePageView, initializeAnalytics } from "./analytics";
import { routes } from "./router";
import { defaultLocale, localeFromPath } from "./seo";

export const createApp = ViteSSG(
  App,
  {
    routes,
    base: import.meta.env.BASE_URL,
    scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0, left: 0 },
  },
  ({ app, router }) => {
    // One instance per app: pages are prerendered concurrently in different languages.
    const i18n = createI18n({
      legacy: false,
      locale: defaultLocale,
      messages: {
        en,
        pl,
      },
    });
    app.use(i18n);

    // The URL decides the language: /en/... is English, everything else Polish.
    router.beforeEach((to) => {
      i18n.global.locale.value = localeFromPath(to.path);
    });

    if (!import.meta.env.SSR) {
      initializeAnalytics();
      router.afterEach((to) => {
        capturePageView(to.fullPath);
      });
    }
  },
);
