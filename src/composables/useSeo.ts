import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { useHead } from "@unhead/vue";
import { useI18n } from "vue-i18n";

import {
  absoluteUrl,
  canonicalUrl,
  defaultLocale,
  defaultOgImage,
  localePath,
  locales,
  type Locale,
} from "../seo";

const ogLocales: Record<Locale, string> = { pl: "pl_PL", en: "en_US" };

/** The active page language (`pl` or `en`). */
export function useLocale() {
  const { locale } = useI18n({ useScope: "global" });
  return computed<Locale>(() => (locale.value === "en" ? "en" : "pl"));
}

/** Builds links that stay in the current page language. */
export function useLocalePath() {
  const locale = useLocale();
  return (path: string) => localePath(path, locale.value);
}

export type SeoInput = {
  /** Language-neutral path of the page, e.g. `/recipes/3`. */
  path: string;
  title: string;
  description: string;
  /** Site-relative or absolute image URL; defaults to the shared preview image. */
  image?: string;
  type?: "website" | "article";
};

/**
 * Title, description, social preview tags, canonical URL and hreflang
 * alternates for a page, in the active language.
 */
export function useSeo(input: MaybeRefOrGetter<SeoInput>) {
  const locale = useLocale();

  useHead(() => {
    const seo = toValue(input);
    const url = canonicalUrl(localePath(seo.path, locale.value));
    const image = absoluteUrl(seo.image ?? defaultOgImage);

    return {
      title: seo.title,
      meta: [
        { name: "description", content: seo.description },
        { property: "og:site_name", content: "Just Bread" },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
        { property: "og:type", content: seo.type ?? "website" },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { property: "og:locale", content: ogLocales[locale.value] },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      link: [
        { rel: "canonical", href: url },
        ...locales.map((alternate) => ({
          rel: "alternate",
          hreflang: alternate,
          href: canonicalUrl(localePath(seo.path, alternate)),
        })),
        { rel: "alternate", hreflang: "x-default", href: canonicalUrl(localePath(seo.path, defaultLocale)) },
      ],
    };
  });
}
