import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  output: "static", site: "https://imrabo.wtf", base: "/",
  redirects: {
    "/features/": "/download/", "/services/": "/about/", "/changelog/": "/download/",
    "/platforms/": "/download/", "/platforms/desktop/": "/download/#desktop",
    "/platforms/mobile/": "/download/#mobile", "/platforms/web/": "/download/",
    "/download/desktop/": "/download/#desktop", "/download/mobile/": "/download/#mobile",
    "/discover/": "/docs/", "/explore/capabilities/": "/docs/",
  },
  integrations: [react(), mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
