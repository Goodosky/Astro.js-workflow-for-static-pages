/**
 * Per-project data: fill this in first. Used by the layout (SEO tags, structured data), header, footer,
 * contact form, robots.txt and the sitemap (`url` is also `site` in astro.config.mjs).
 */

export type NavLink = { label: string; href: string };
export type NavItem =
  /** Plain link */
  | NavLink
  /** Dropdown with a list of links */
  | { label: string; links: NavLink[] }
  /** Megamenu: dropdown with titled columns of links */
  | { label: string; columns: { title: string; links: NavLink[] }[] };

/**
 * Header navigation. The link to the current page gets aria-current="page" and is highlighted.
 * Internal hrefs end with "/" (e.g. "/oferta/"), matching `trailingSlash: "always"` in astro.config.mjs.
 */
const nav: NavItem[] = [
  {
    label: "Megamenu",
    columns: [
      {
        title: "Category1",
        links: [
          { label: "CollapseLink1", href: "/collapselink1/" },
          { label: "CollapseLink2", href: "/collapselink2/" },
          { label: "CollapseLink3", href: "/collapselink3/" },
        ],
      },
      {
        title: "Category2",
        links: [
          { label: "CollapseLink1", href: "/collapselink1/" },
          { label: "CollapseLink2", href: "/collapselink2/" },
        ],
      },
      {
        title: "Category3",
        links: [
          { label: "CollapseLink1", href: "/collapselink1/" },
          { label: "CollapseLink2", href: "/collapselink2/" },
        ],
      },
    ],
  },
  { label: "Link1", href: "/link1/" },
  { label: "Link2", href: "/link2/" },
  {
    label: "NavCollapse",
    links: [
      { label: "CollapseLink1", href: "/collapselink1/" },
      { label: "CollapseLink2", href: "/collapselink2/" },
      { label: "CollapseLink3", href: "/collapselink3/" },
    ],
  },
  { label: "Kontakt", href: "/contact/" },
];

export const site = {
  /** Production URL, no trailing slash. Used for canonical links, og:url and the sitemap. */
  url: "https://example.com",
  name: "Nazwa firmy",
  description: "Krótki opis strony (do 160 znaków), używany gdy podstrona nie poda własnego.",
  lang: "pl",
  locale: "pl_PL",
  /** Browser UI color on mobile. */
  themeColor: "#0a082b",

  /**
   * schema.org type for the structured data (JSON-LD) in the layout. Use the most specific one that fits,
   * e.g. "Dentist", "Restaurant", "Plumber", "LegalService": https://schema.org/LocalBusiness#subtypes
   */
  businessType: "LocalBusiness",

  contact: {
    phone: "+48 000 000 000",
    email: "kontakt@example.com",
    address: {
      street: "ul. Przykładowa 1",
      postalCode: "00-000",
      city: "Warszawa",
      /** ISO 3166-1 alpha-2 */
      country: "PL",
    },
  },

  /**
   * Where the contact form posts to. A static site needs an external form backend
   * (Formspree, Web3Forms, Netlify Forms, a WordPress endpoint…).
   */
  formAction: "",

  /** Remove the ones the client doesn't use. Rendered in the header and footer. */
  socials: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
  } satisfies Partial<Record<"facebook" | "instagram" | "linkedin" | "pinterest" | "tiktok" | "x" | "youtube", string>>,

  nav,
};

/** "+48 000 000 000" → "tel:+48000000000" */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** "ul. Przykładowa 1, 00-000 Warszawa" */
export const formatAddress = ({ street, postalCode, city }: typeof site.contact.address) =>
  `${street}, ${postalCode} ${city}`;
