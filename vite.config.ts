import { defineConfig, loadEnv } from "vite";
import fs from "node:fs/promises";
import path from "path";
import vue from "@vitejs/plugin-vue";
import vueI18n from '@intlify/unplugin-vue-i18n/vite';
import type {} from "vite-ssg";
import { buildSitemap, sitemapPaths } from "./src/sitemap";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const siteUrl = env.VITE_SITE_URL || "https://justbread.app";
  const outDir = path.resolve(import.meta.dirname, "dist");
  let prerenderedPaths: string[] = [];

  return {
    base: '/',
    plugins: [
      vue(),
      vueI18n({
        include: path.resolve(import.meta.dirname, './src/locales/**'),
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    ssgOptions: {
      includedRoutes(paths, routes) {
        prerenderedPaths = sitemapPaths(paths, routes);
        return paths;
      },
      async onFinished() {
        await fs.writeFile(path.join(outDir, "sitemap.xml"), buildSitemap(siteUrl, prerenderedPaths));
      },
    },
  };
});
