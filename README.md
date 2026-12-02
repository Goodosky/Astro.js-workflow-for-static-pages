# Astro workflow for static pages

A starter for static client sites built at [stronkadlaciebie.pl](https://stronkadlaciebie.pl): **Astro 7 + Tailwind CSS 4**, no UI framework. Components are plain `.astro` files, and interactivity comes from native HTML (`<details>`, `<dialog>`, Popover API, Invoker Commands) plus small vanilla scripts.

- **One file per client**: name, URL, contact details, address, social links, navigation and form endpoint live in `src/site.ts`.
- **Ready components**: collapse/accordion, modal, offcanvas, nav dropdown/megamenu, slider, lightbox, background image, contact form.
- **Fast by default**: self-hosted fonts with preload and fallback metrics, responsive AVIF/WebP images, links prerendered on hover (Speculation Rules), cross-fading pages (View Transitions). No client-side framework.
- **SEO basics**: per-page title and description, canonical URL, Open Graph image, JSON-LD structured data, sitemap, `robots.txt`, 404 page.
- **Polish-market extras**: contact form and a privacy policy page skeleton (RODO).
- **Tooling**: [Biome](https://biomejs.dev) formats, lints and sorts Tailwind classes; [Lefthook](https://lefthook.dev) runs it on commit and runs the build on push.

## Contents

- [Quick start](#quick-start)
- [New project checklist](#new-project-checklist)
- [Project structure](#project-structure)
- [Pages and SEO](#pages-and-seo)
- [Navigation](#navigation)
- [Images](#images)
- [Icons](#icons)
- [Components](#components)
- [Formatting, linting and git hooks](#formatting-linting-and-git-hooks)

## Quick start

Requires Node 22.12+.

```bash
npm install
npm run dev
```

| Command           | Action                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Install dependencies and the git hooks       |
| `npm run dev`     | Start the dev server at `localhost:4321`     |
| `npm run check`   | Type-check, then lint and check formatting   |
| `npm run fix`     | Format, sort Tailwind classes, apply fixes   |
| `npm run build`   | Type-check, then build the site to `./dist/` |
| `npm run preview` | Preview the build locally                    |

Open `/demo/` in the dev server to see every component in action.

## New project checklist

1. **Site data**: fill in `src/site.ts`: production URL, name, description, `businessType`, contact details and address, `formAction`, social links and `nav`. The header, footer, SEO tags, structured data, contact form, sitemap and `robots.txt` all read from it.
2. **Brand assets**: replace
   - `src/assets/images/logo.png`
   - `src/assets/images/og-default.jpg`: default share image, 1200×630
   - `public/favicon.svg`
   - `public/apple-touch-icon.png`: 180×180, no transparency
3. **Theme**: set colors, fonts and breakpoints in the `@theme` block of `src/assets/styles/global.css` (Tailwind 4 has no `tailwind.config.js`).
4. **Font**: in `astro.config.mjs` → `fonts`, set `name` to any [Fontsource](https://fontsource.org) font. Fonts are downloaded at build time and served from your own domain. If you rename `cssVariable`, update it in `global.css` and in `<Font />` in `src/layouts/Layout.astro` too.
5. **Base styles**: adjust headings, paragraphs and buttons in `global.css`. Button colors pass WCAG AA contrast with the demo palette; re-check them after changing colors.
6. **Privacy policy**: fill in the placeholders in `src/pages/polityka-prywatnosci.astro` (linked from the footer and the contact form).
7. **Before going live**: delete `src/pages/demo.astro` and `src/assets/images/demo/`, and replace the placeholder links in `site.nav`.

## Project structure

```
src/
├── site.ts               # per-client data: name, URL, contact, socials, nav, form endpoint
├── pages/                # one file per route (index, contact, privacy policy, 404, demo, robots.txt)
├── layouts/Layout.astro  # <head>, SEO tags, structured data, header and footer
├── components/
│   ├── layout/           # Header, Footer, NavCollapse, Socials
│   └── ui/               # Collapse, Modal, Offcanvas, Slider, Lightbox, BackgroundImage, ContactForm
├── lib/                  # small TS helpers: breakpoints, uid, dialog polyfill
└── assets/
    ├── icons/            # SVG icons, imported as components
    ├── images/           # imported images, optimized at build; demo/ is only for demo.astro
    └── styles/           # global.css (Tailwind theme and base styles), contact-form.css
```

Import anything under `src/` through the `@/` alias, e.g. `import Modal from "@/components/ui/Modal.astro";`.

## Pages and SEO

Every page uses `Layout` and passes its own title and description:

```astro
<Layout title="Oferta" description="What this page is about, up to ~160 characters.">
```

| Prop          | Effect                                                                                             |
| :------------ | :------------------------------------------------------------------------------------------------- |
| `title`       | Renders as `Oferta \| Site name`. Leave it out on the home page to show just the name.             |
| `description` | Meta description. Defaults to `site.description`.                                                  |
| `image`       | Share image for this page (any imported image, cropped to 1200×630). Defaults to `og-default.jpg`. |
| `noindex`     | Keeps the page out of search results (`/404` uses it).                                             |

The sitemap (`/sitemap-index.xml`) and `/robots.txt` are generated at build time from `site.url`. Every page is in the sitemap; to leave one out, add a [`filter`](https://docs.astro.build/en/guides/integrations-guide/sitemap/#filter) to `sitemap()` in `astro.config.mjs` that compares the exact path.

Every page also gets [LocalBusiness structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business) (JSON-LD) built from `src/site.ts`: `businessType`, name, contact details, address and social profiles.

### URLs

Every page has one address, ending with a slash: `/oferta/` (`trailingSlash: "always"` in `astro.config.mjs`). The canonical link and the sitemap use it, so write internal links the same way (`href="/oferta/"`). In `npm run dev`, `/oferta` without the slash shows a 404, so mistakes are easy to spot.

Pages build as `dist/oferta/index.html` (`build.format: "directory"`). Every common host (Apache, LiteSpeed, nginx, Netlify, Cloudflare Pages, Vercel) serves that at `/oferta/` and redirects `/oferta` to it with no extra setup.

### Faster navigation

Both are set up in the layout and `global.css`, need no JavaScript, and are ignored by browsers that don't support them:

- **Speculation Rules**: hovering (or starting to tap) a link to another page of the site prerenders it, so it opens instantly. Chromium-based browsers only. If you add analytics, check that it ignores prerendered pages the visitor never opens.
- **View Transitions**: pages cross-fade on navigation (`@view-transition` in `global.css`), unless the visitor prefers reduced motion.

## Navigation

Menu items live in `site.nav` in `src/site.ts`. Each item is one of:

```ts
{ label: "Oferta", href: "/oferta/" }                                  // plain link
{ label: "Usługi", links: [{ label, href }, …] }                       // dropdown
{ label: "Produkty", columns: [{ title, links: [{ label, href }, …] }] } // megamenu
```

The link to the current page gets `aria-current="page"` and is highlighted, and so is the dropdown that contains it.

The header switches from the mobile menu to the desktop nav at the `nav` breakpoint (`--breakpoint-nav` in `global.css`, mirrored in `src/lib/breakpoints.ts`). Use the `nav:` and `max-nav:` variants to match it in your own classes.

## Images

Put images in `src/assets/images/`, import them, and use Astro's built-in `<Image />` and `<Picture />`:

```astro
---
import { Image, Picture } from "astro:assets";
import demoImg from "@/assets/images/demo/demo-img.jpg";
---

<!-- srcset + sizes are generated automatically (image.layout: "constrained" in astro.config.mjs) -->
<Image src={demoImg} alt="" />

<!-- Tell the browser how wide the image is rendered, so it picks the right file -->
<Picture src={demoImg} alt="" formats={["avif", "webp"]} sizes="(min-width: 1024px) 50vw, 100vw" />

<!-- Hero / LCP image: loading="eager" + fetchpriority="high" -->
<Image src={demoImg} alt="" layout="full-width" priority />
```

Useful props: `layout` (`constrained` | `full-width` | `fixed` | `none`), `sizes`, `widths`, `priority`, `quality`, `fit`, `position`. See the [Astro images guide](https://docs.astro.build/en/guides/images/).

### Background image

```astro
---
import BackgroundImage from "@/components/ui/BackgroundImage.astro";
import bgImg from "@/assets/images/demo/bg-img.jpg";
---

<BackgroundImage src={bgImg} overlay>
  <div class="container on-dark py-10">CONTENT HERE</div>
</BackgroundImage>
```

Renders a real `<img>` with `srcset` behind the content (not a CSS `background-image`), so only the size the browser needs is downloaded. `overlay` darkens the image for readable text, `on-dark` switches text to light colors, and `priority` is for a hero section.

## Icons

Icons are plain `.svg` files in `src/assets/icons/`, imported as [Astro SVG components](https://docs.astro.build/en/guides/images/#svg-components). The SVG is inlined into the HTML, so it inherits `currentColor` and can be sized with Tailwind classes:

```astro
---
import Facebook from "@/assets/icons/facebook.svg";
---

<Facebook class="size-8 text-primary" />

<!-- `size` sets width and height -->
<Facebook size={32} />
```

To add one, download the SVG (e.g. from [Iconify](https://icon-sets.iconify.design/)) into `src/assets/icons/`, make sure its fill or stroke uses `currentColor`, and keep `width="1em" height="1em"` so it scales with the font size by default.

## Components

Site chrome (header, footer, nav, social links) is in `src/components/layout/`; reusable building blocks are in `src/components/ui/`. They are plain `.astro` files, so edit them freely. A component's `<script>` is bundled only into pages that use it.

### Collapse / accordion

Native `<details>`: works without JavaScript and is accessible by default. Collapses with the same `group` form an accordion (only one open at a time).

```astro
---
import Collapse from "@/components/ui/Collapse.astro";
---

<Collapse title="Single collapse">content here</Collapse>

<Collapse title="Accordion item 1" group="faq">content here</Collapse>
<Collapse title="Accordion item 2" group="faq" expanded>content here</Collapse>
```

### Modal

Native `<dialog>`: the browser handles the focus trap, Esc, the backdrop and making the page behind it inert. Opening and closing use the `commandfor`/`command` attributes, so they need none of our JavaScript. A click outside closes it.

```astro
---
import Modal from "@/components/ui/Modal.astro";
---

<Modal title="Modal title">
  <span slot="toggler" class="btn-primary">Open modal</span>
  Modal content here
</Modal>
```

To open a modal from anywhere else, give it an `id` (`<Modal id="my-modal" …>`) and use `<button commandfor="my-modal" command="show-modal">`.

### Offcanvas

Below `breakpoint` (default `lg`), the toggler opens a slide-in panel (native Popover API: Esc and a click outside close it). From `breakpoint` up, the toggler is hidden and the content renders inline.

```astro
---
import Offcanvas from "@/components/ui/Offcanvas.astro";
---

<Offcanvas title="Menu" breakpoint="lg">
  <span slot="toggler">Toggle</span>

  <ul class="flex gap-7 max-lg:flex-col">
    <li><a href="#">Link 1</a></li>
    <li><a href="#">Link 2</a></li>
  </ul>
</Offcanvas>
```

### Nav dropdown / megamenu

The header builds these from `site.nav` (see [Navigation](#navigation)), so you rarely use `NavCollapse` directly. It goes inside the nav `<ul>`. On mobile it is an accordion; from the `nav` breakpoint up it opens on hover and click, and closes on Esc or a click outside. A dropdown that would overflow the screen (e.g. a wide megamenu) is shifted back in automatically.

```astro
<NavCollapse title="Offer">
  <li><a href="#">Link 1</a></li>
  <li><a href="#">Link 2</a></li>
</NavCollapse>
```

### Slider

Built on [Embla Carousel](https://www.embla-carousel.com/), which is headless: the arrows, dots and ARIA live in `Slider.astro`. Every direct child is a slide, so any element works (`<div>`, `<article>`, `<a>`…).

```astro
---
import Slider from "@/components/ui/Slider.astro";
---

<Slider perView={3} options={{ loop: false }}>
  <div class="bg-primary p-5">First slide</div>
  <div class="bg-primary p-5">Second slide</div>
  <div class="bg-primary p-5">Third slide</div>
  <div class="bg-primary p-5">Fourth slide</div>
</Slider>
```

| Prop       | Default      | Effect                                                                                                                                                          |
| :--------- | :----------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `perView`  | `1`          | Slides visible at once from `sm` up (always one below `sm`).                                                                                                    |
| `gap`      | `25`         | Space between slides, in px.                                                                                                                                    |
| `arrows`   | `true`       | Built-in arrows, shown from `sm` up.                                                                                                                            |
| `dots`     | `true`       | Built-in dots, shown below `sm`.                                                                                                                                |
| `autoplay` | `false`      | `true` (every 5 s) or a delay in ms. Pauses on hover and focus, stops once the user drags or uses a control, and is off for visitors who prefer reduced motion. |
| `options`  | `{}`         | [Embla options](https://www.embla-carousel.com/api/options/) (`loop`, `align`, `slidesToScroll`, `breakpoints`…), merged over the defaults in `Slider.astro`.   |
| `label`    | `"Karuzela"` | Accessible name of the carousel.                                                                                                                                |

If every slide fits on screen, the arrows and dots are hidden. For custom arrows, set `arrows={false}` and add buttons with `data-slider-prev` / `data-slider-next` in `slot="before-slides"` or `slot="after-slides"` (example in `demo.astro`).

### Lightbox

Native `<dialog>` plus Embla for swiping (no extra dependency; Embla is downloaded only when an image is first opened). Images with the same `gallery` can be browsed with the arrows, the ←/→ keys or a swipe. Esc or a click next to the image closes it. Without JavaScript, the thumbnail links to the full-size image.

```astro
---
import Lightbox from "@/components/ui/Lightbox.astro";
import demoImg from "@/assets/images/demo/demo-img.jpg";
---

<Lightbox src={demoImg} alt="Description" gallery="gallery_name" sizes="(min-width: 640px) 50vw, 100vw" />
```

### Contact form

```astro
---
import ContactForm from "@/components/ui/ContactForm.astro";
---

<ContactForm />
```

A static site can't receive form posts itself, so set `formAction` in `src/site.ts` to a form backend (Formspree, Web3Forms, Netlify Forms, a WordPress endpoint…). The form is sent in the background and a success or error message appears under it; any 2xx response counts as success. Without JavaScript it falls back to a normal form post. Styles are in `src/assets/styles/contact-form.css`; `src/pages/contact.astro` shows it in use.

## Formatting, linting and git hooks

[Biome](https://biomejs.dev) formats and lints `.astro`, `.ts`, `.css`, `.json` and `.md` files (config: `biome.json`). It also sorts Tailwind classes in the same order as Prettier's Tailwind plugin, using your theme from `global.css`.

- `npm run fix` formats everything and sorts classes; `npm run check` only reports.
- [Lefthook](https://lefthook.dev) git hooks (config: `lefthook.yml`, installed by `npm install`):
  - `pre-commit` runs Biome on staged files and re-stages the fixes.
  - `pre-push` runs `biome ci`, `astro check` and the build.
  - Skip them once with `--no-verify`, or with `LEFTHOOK=0`.
- **VS Code**: install the recommended extensions (Astro, Biome, Tailwind CSS IntelliSense). `.vscode/settings.json` already makes Biome the formatter and formats and sorts classes on save.

Biome's `.astro` template support is experimental (`html.experimentalFullSupportEnabled`). It works on this repo, but complex `{…}` expressions in templates are sometimes indented oddly.
