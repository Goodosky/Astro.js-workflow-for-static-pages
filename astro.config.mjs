// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { site } from "./src/site.ts";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Needed for canonical links, og:url and the sitemap. Set it in src/site.ts.
  site: site.url,

  integrations: [
    sitemap({
      // Keep the component demo (and anything else not meant for search) out of the sitemap.
      filter: (page) => !page.includes("/demo"),
    }),
  ],

  // Self-hosted fonts: downloaded at build time, served from /_astro/fonts,
  // with preload links and size-adjusted fallbacks (less layout shift).
  // Swap provider/name per project. Add more entries for more families.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Manrope",
      cssVariable: "--font-manrope",
      weights: ["200 800"], // variable font: one file covers every weight
      styles: ["normal"],
      subsets: ["latin", "latin-ext"],
    },
  ],

  image: {
    // Every <Image>/<Picture> gets srcset + sizes generated automatically.
    // Override per image with layout="full-width" | "fixed" | "none".
    layout: "constrained",
    // We style images ourselves (see global.css), so Tailwind classes always win.
    responsiveStyles: false,
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
