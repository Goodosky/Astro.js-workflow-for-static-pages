/**
 * Per-project data: fill this in first. Used by the layout (SEO tags), header, footer,
 * robots.txt and the sitemap (`url` is also `site` in astro.config.mjs).
 */
export const site = {
  /** Production URL, no trailing slash. Used for canonical links, og:url and the sitemap. */
  url: "https://example.com",
  name: "Nazwa firmy",
  description: "Krótki opis strony (do 160 znaków), używany gdy podstrona nie poda własnego.",
  lang: "pl",
  locale: "pl_PL",
  /** Browser UI color on mobile. */
  themeColor: "#0a082b",

  contact: {
    phone: "+48 000 000 000",
    email: "kontakt@example.com",
    address: "ul. Przykładowa 1, 00-000 Warszawa",
  },

  /** Remove the ones the client doesn't use. Rendered in the header and footer. */
  socials: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
  } satisfies Partial<Record<"facebook" | "instagram" | "pinterest" | "tiktok" | "twitter", string>>,
};

/** "+48 000 000 000" → "tel:+48000000000" */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
