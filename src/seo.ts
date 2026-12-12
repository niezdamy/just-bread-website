export const siteUrl = (import.meta.env.VITE_SITE_URL ?? "https://justbread.app").replace(/\/$/, "");

export const locales = ["pl", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "pl";

/** Shared social preview image (1200×630) in `public/`. */
export const defaultOgImage = "/og-image.jpg";

export function canonicalUrl(path: string) {
  return `${siteUrl}${path === "/" ? "/" : path.replace(/\/$/, "")}`;
}

/** Absolute URL for a site-relative asset or page path. */
export function absoluteUrl(path: string) {
  return new URL(path, `${siteUrl}/`).href;
}

/** The locale a URL path belongs to: English pages live under `/en`. */
export function localeFromPath(path: string): Locale {
  return path === "/en" || path.startsWith("/en/") ? "en" : defaultLocale;
}

/** The language-neutral path, e.g. `/en/recipes/3` → `/recipes/3`. */
export function stripLocale(path: string) {
  if (localeFromPath(path) === defaultLocale) {
    return path;
  }

  return path.slice("/en".length) || "/";
}

/** The path of a page in the given locale, e.g. (`/recipes`, `en`) → `/en/recipes`. */
export function localePath(path: string, locale: Locale) {
  const neutral = stripLocale(path);

  if (locale === defaultLocale) {
    return neutral;
  }

  return neutral === "/" ? `/${locale}` : `/${locale}${neutral}`;
}
