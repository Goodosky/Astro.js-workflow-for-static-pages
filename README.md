# 🚀 Astro.js - workflow for static pages

My workflow for building static pages for stronkadlaciebie.pl clients.
Astro 7 + Tailwind CSS 4. No UI framework: components are `.astro` files, and interactivity uses native HTML features plus small vanilla scripts.

👉 Default styles for headings, paragraphs, buttons, etc.
👉 Self-hosted fonts with preload and fallback metrics (Astro Fonts API)
👉 Responsive images with `srcset`/`sizes`, AVIF/WebP and lazy loading (built-in `astro:assets`)
👉 Inline SVG icons with a one-line component
👉 Ready components: collapse/accordion, modal, offcanvas, nav dropdown/megamenu, slider, lightbox, background image
👉 HTML split into components (e.g. header and footer in separate files)
👉 SEO basics: per-page title/description, canonical, Open Graph image, structured data (JSON-LD), sitemap, `robots.txt`, 404 page
👉 One file for per-client data (`src/site.ts`): name, URL, contact details, social links, navigation, form endpoint
👉 Contact form with background sending, and a privacy policy page skeleton (RODO)
👉 Instant page loads: links are prerendered on hover (Speculation Rules) and pages cross-fade (View Transitions), no JS
👉 Formatting and linting with [Biome](https://biomejs.dev), including Tailwind class sorting, checked by Lefthook git hooks

## Project structure

```
src/
├── site.ts               # per-client data: name, URL, contact, socials, nav, form endpoint
├── pages/                # one file per route
├── layouts/Layout.astro  # <head>, SEO tags, header and footer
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

## Commands

Requires Node 22.12+.

| Command           | Action                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Install dependencies                         |
| `npm run dev`     | Start the dev server at `localhost:4321`     |
| `npm run check`   | Type-check, then lint and check formatting   |
| `npm run fix`     | Format, sort Tailwind classes, apply fixes   |
| `npm run build`   | Type-check, then build the site to `./dist/` |
| `npm run preview` | Preview the build locally                    |

Docs: https://docs.astro.build

## Before you start

1. **Site data**: fill in `src/site.ts` (production URL, name, description, business type, contact details and address, form endpoint, social links, navigation). The header, footer, SEO tags, structured data, contact form, sitemap and `robots.txt` read from it. Replace `src/assets/images/logo.png`, `public/favicon.svg`, `public/apple-touch-icon.png` (180×180, no transparency) and `src/assets/images/og-default.jpg` (the default share image, 1200×630).
2. **Theme**: set colors, fonts and breakpoints in the `@theme` block of `src/assets/styles/global.css` (Tailwind 4 has no `tailwind.config.js`).
3. **Fonts**: set the font in `astro.config.mjs` → `fonts`. Fonts are downloaded at build time and served from your own domain. To change the font, change `name` (any [Fontsource](https://fontsource.org) font), then update the `cssVariable` used in `global.css` and in `<Font />` in `src/layouts/Layout.astro`.
4. **Base styles**: adjust headings, paragraphs and buttons in `src/assets/styles/global.css`. Button colors pass WCAG AA contrast with the demo palette; re-check them when you change colors.
5. **Privacy policy**: fill in the placeholders in `src/pages/polityka-prywatnosci.astro` (linked from the footer and the contact form).
6. **Demo**: see `src/pages/demo.astro` for how every component works. Delete it and `src/assets/images/demo/` before going live.

## Pages and SEO

Every page uses `Layout` and passes its own title and description:

```astro
<Layout title="Oferta" description="What this page is about, up to ~160 characters.">
```

- `title` renders as `Oferta | Site name`. Leave it out on the home page to show just the site name.
- `image` sets the share image for that page (any imported image; cropped to 1200×630).
- `noindex` keeps the page out of search results (`/404` uses it).

The sitemap (`/sitemap-index.xml`) and `/robots.txt` are generated at build time from `site.url`. Every page is in the sitemap; to leave one out, add a [`filter`](https://docs.astro.build/en/guides/integrations-guide/sitemap/#filter) to `sitemap()` in `astro.config.mjs` that compares the exact path.

Every page also gets [structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business) (JSON-LD) describing the business: `site.businessType`, name, contact details, address and social profiles from `src/site.ts`.

### URLs

Every page has one address ending with a slash, e.g. `/oferta/` (`trailingSlash: "always"` in `astro.config.mjs`), used by the canonical link and the sitemap. Write internal links the same way (`href="/oferta/"`); in `npm run dev`, `/oferta` without the slash shows a 404 so mistakes are easy to spot.

Pages build as `dist/oferta/index.html` (`build.format: "directory"`), which every host serves at `/oferta/` with no setup, and redirects `/oferta` to it on its own (Apache, LiteSpeed, nginx, Netlify, Cloudflare Pages, Vercel).

### Faster navigation

Both are set up in the layout and `global.css`, need no JavaScript, and are ignored by browsers that don't support them:

- **Speculation Rules**: hovering (or starting to tap) a link to another page of the site prerenders it, so it opens instantly. Chromium-based browsers only. If you add analytics, check that it ignores prerendered pages the visitor never opens.
- **View Transitions**: pages cross-fade on navigation (`@view-transition` in `global.css`), unless the visitor prefers reduced motion.

## Navigation

The menu items live in `src/site.ts` → `nav`: a plain link (`href`), a dropdown (`links`) or a megamenu (`columns`). The link to the current page gets `aria-current="page"` and is highlighted, and so is the dropdown that contains it.

The header switches from the mobile menu to the desktop nav at the `nav` breakpoint (`--breakpoint-nav` in `global.css`, also in `src/lib/breakpoints.ts`). It creates `nav:` and `max-nav:` variants for your own classes.

## Contact form

```astro
---
import ContactForm from "@/components/ui/ContactForm.astro";
---

<ContactForm />
```

A static site can't receive form posts itself: set `formAction` in `src/site.ts` to a form backend (Formspree, Web3Forms, Netlify Forms, a WordPress endpoint…). The form is sent in the background and a success or error message appears under it; without JS it is a normal form post. Any 2xx response counts as success. Styles are in `src/assets/styles/contact-form.css`.

## Images

Use Astro's built-in `<Image />` and `<Picture />`. Put images in `src/assets/images/` and import them:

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

Useful props: `layout` (`constrained` | `full-width` | `fixed` | `none`), `sizes`, `widths`, `priority`, `quality`, `fit`, `position`.
Docs: https://docs.astro.build/en/guides/images/

### Background image

```astro
---
import BackgroundImage from "@/components/ui/BackgroundImage.astro";
import bgImg from "@/assets/images/demo/bg-img.jpg";
---

<BackgroundImage src={bgImg} overlay>
  <div class="container py-10 on-dark">CONTENT HERE</div>
</BackgroundImage>
```

This renders a real `<img>` with `srcset` behind the content, so only the size the browser needs is downloaded. Add `priority` for a hero section.

## Icons

Icons are plain `.svg` files in `src/assets/icons/`, imported as components ([Astro SVG components](https://docs.astro.build/en/guides/images/#svg-components)). The SVG is inlined into the HTML, so it inherits `currentColor` and can be sized with Tailwind classes.

```astro
---
import Facebook from "@/assets/icons/facebook.svg";
---

<Facebook class="size-8 text-primary" />

<!-- `size` sets width and height -->
<Facebook size={32} />
```

To add an icon, find it on [Iconify](https://icon-sets.iconify.design/) (or any other source), download the SVG into `src/assets/icons/`, and make sure it uses `currentColor` for its fill or stroke. Keep `width="1em" height="1em"` so it scales with the font size by default.

## Components

> Every component is a plain `.astro` file: site chrome (header, footer, nav, social links) in `src/components/layout/`, reusable building blocks in `src/components/ui/`. Edit them freely.
> A component's `<script>` is bundled only into pages that use that component.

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

Native `<dialog>`. The browser handles the focus trap, Esc, the backdrop and making the page behind it inert. Opening and closing works without our JavaScript (`commandfor`/`command` attributes). Click outside to close.

```astro
---
import Modal from "@/components/ui/Modal.astro";
---

<Modal title="Modal title">
  <span slot="toggler" class="btn-primary">Open modal</span>
  Modal content here
</Modal>
```

You can also open a modal from anywhere: pass `id="my-modal"` and use `<button commandfor="my-modal" command="show-modal">`.

### Offcanvas

Below `breakpoint`, a toggler opens a slide-in panel (native Popover API: Esc and click-outside close it). From `breakpoint` up, the toggler is hidden and the content renders inline.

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

The header builds these from `site.nav` (see [Navigation](#navigation)), so usually you don't use it directly. It goes inside the nav `<ul>`. On mobile it is an accordion. On desktop (from the `nav` breakpoint) it opens on hover and click, and closes on Esc or a click outside. A dropdown that would stick out of the screen (e.g. a wide megamenu) is shifted back in automatically.

```astro
<NavCollapse title="Offer">
  <li><a href="#">Link 1</a></li>
  <li><a href="#">Link 2</a></li>
</NavCollapse>
```

### Slider

[Embla Carousel](https://www.embla-carousel.com/). Embla is headless: the arrows, dots and ARIA live in `Slider.astro`.

- `perView`: slides visible at once from `sm` up (one below `sm`). Default `1`.
- `gap`: space between slides in px. Default `25`.
- `arrows` / `dots`: built-in controls. Arrows show from `sm` up, dots below it. Both default `true`.
- `autoplay`: `true` (every 5 s) or a delay in ms. Pauses on hover and focus, stops once the user drags or uses a control, and is off for visitors who prefer reduced motion.
- `options`: [Embla options](https://www.embla-carousel.com/api/options/) (`loop`, `align`, `slidesToScroll`, `breakpoints`…). Site-wide defaults are in `defaults` in `Slider.astro`.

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

Every direct child of the slider is a slide, so any element works (`<div>`, `<article>`, `<a>`…).

Custom arrows for a single slider: set `arrows={false}` and add buttons with `data-slider-prev` / `data-slider-next` in `slot="before-slides"` or `slot="after-slides"`. There is an example in `demo.astro`. If every slide fits on screen, the arrows and dots are hidden.

### Lightbox

Native `<dialog>` plus Embla (the same library as the slider) for swiping. No extra dependency, and Embla is only downloaded when an image is first opened. Images with the same `gallery` can be browsed with arrows, ←/→ keys or a swipe. Esc or a click next to the image closes it. Without JS, the thumbnail links to the full-size image.

```astro
---
import Lightbox from "@/components/ui/Lightbox.astro";
import demoImg from "@/assets/images/demo/demo-img.jpg";
---

<Lightbox src={demoImg} alt="" gallery="gallery_name" sizes="(min-width: 640px) 50vw, 100vw" />
```

## Formatting and linting

[Biome](https://biomejs.dev) formats and lints `.astro`, `.ts`, `.css`, `.json` and `.md` files (config: `biome.json`). It also sorts Tailwind classes in the same order as Prettier's Tailwind plugin, using your theme from `global.css`.

- `npm run fix` formats everything and sorts classes. `npm run check` only reports.
- Git hooks ([Lefthook](https://lefthook.dev), config: `lefthook.yml`, installed by `npm install`): `pre-commit` runs Biome on staged files and re-stages the fixes; `pre-push` runs `biome ci`, `astro check` and the build. Skip once with `--no-verify`.
- VS Code: install the recommended extensions (Astro, Biome, Tailwind CSS IntelliSense). `.vscode/settings.json` already makes Biome the formatter, formats on save and sorts classes on save.

Biome's support for `.astro` templates is marked experimental (`html.experimentalFullSupportEnabled`). It works on this repo, but complex `{…}` expressions in templates are sometimes indented oddly.
