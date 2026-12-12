function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Paths of prerendered pages that belong in the sitemap: drops redirects,
 * dynamic and catch-all routes, and duplicates.
 */
export function sitemapPaths(
  paths: readonly string[],
  routes: readonly { path: string; redirect?: unknown }[],
) {
  const redirects = new Set(routes.filter((route) => route.redirect).map((route) => route.path));

  return [...new Set(paths)].filter((path) => !redirects.has(path) && !path.includes(":") && !path.includes("*"));
}

export function buildSitemap(siteUrl: string, paths: readonly string[]) {
  const base = siteUrl.replace(/\/$/, "");
  const urls = paths
    .map((path) => `  <url>\n    <loc>${escapeXml(`${base}${path === "/" ? "/" : path.replace(/\/$/, "")}`)}</loc>\n  </url>`)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
