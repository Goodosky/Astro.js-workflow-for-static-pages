// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  integrations: [icon()],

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
