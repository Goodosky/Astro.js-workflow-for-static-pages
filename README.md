# 🚀 Astro.js - workflow for static pages

My workflow for building static pages for stronkadlaciebie.pl clients.
Astro 7 + Tailwind CSS 4. No UI framework: components are `.astro` files, and interactivity uses native HTML features plus small vanilla scripts.

👉 Default styles for headings, paragraphs, buttons, etc.
👉 Self-hosted fonts with preload and fallback metrics (Astro Fonts API)
👉 Responsive images with `srcset`/`sizes`, AVIF/WebP and lazy loading (built-in `astro:assets`)
👉 Inline SVG icons with a one-line component
👉 Ready components: collapse/accordion, modal, offcanvas, nav dropdown/megamenu, slider, lightbox, background image
👉 HTML split into components (e.g. header and footer in separate files)
👉 SEO basics: per-page title/description, canonical, Open Graph image, sitemap, `robots.txt`, 404 page
👉 One file for per-client data (`src/site.ts`): name, URL, contact details, social links
👉 Formatting and linting with [Biome](https://biomejs.dev), including Tailwind class sorting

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

1. **Site data**: fill in `src/site.ts` (production URL, name, description, contact details, social links). The header, footer, SEO tags, sitemap and `robots.txt` read from it. Replace `src/assets/images/logo.png`, `public/favicon.svg` and `src/assets/images/og-default.jpg` (the default share image, 1200×630).
2. **Theme**: set colors, fonts and breakpoints in the `@theme` block of `src/assets/styles/global.css` (Tailwind 4 has no `tailwind.config.js`).
3. **Fonts**: set the font in `astro.config.mjs` → `fonts`. Fonts are downloaded at build time and served from your own domain. To change the font, change `name` (any [Fontsource](https://fontsource.org) font), then update the `cssVariable` used in `global.css` and in `<Font />` in `src/layouts/Layout.astro`.
4. **Base styles**: adjust headings, paragraphs and buttons in `src/assets/styles/global.css`. Button colors pass WCAG AA contrast with the demo palette; re-check them when you change colors.
5. **Demo**: see `src/pages/demo.astro` for how every component works.

## Pages and SEO

Every page uses `Layout` and passes its own title and description:

```astro
<Layout title="Oferta" description="What this page is about, up to ~160 characters.">
```

- `title` renders as `Oferta | Site name`. Leave it out on the home page to show just the site name.
- `image` sets the share image for that page (any imported image; cropped to 1200×630).
- `noindex` keeps the page out of search results. `/demo` uses it and is also left out of the sitemap (`astro.config.mjs` → `sitemap({ filter })`). Delete `src/pages/demo.astro` before going live if you don't need it.

The sitemap (`/sitemap-index.xml`) and `/robots.txt` are generated at build time from `site.url`.

## Images

Use Astro's built-in `<Image />` and `<Picture />`. Put images in `src/assets/images/` and import them:

```astro
---
import { Image, Picture } from "astro:assets";
import demoImg from "@images/demo-img.jpg";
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
import BackgroundImage from "@components/BackgroundImage.astro";
import bgImg from "@images/bg-img.jpg";
---

<BackgroundImage src={bgImg} overlay>
  <div class="container py-10 on-dark">CONTENT HERE</div>
</BackgroundImage>
```

This renders a real `<img>` with `srcset` behind the content, so only the size the browser needs is downloaded. Add `priority` for a hero section.

## Icons

Icons are plain `.svg` files in `src/icons/`, imported as components ([Astro SVG components](https://docs.astro.build/en/guides/images/#svg-components)). The SVG is inlined into the HTML, so it inherits `currentColor` and can be sized with Tailwind classes.

```astro
---
import Facebook from "@icons/facebook.svg";
---

<Facebook class="size-8 text-primary" />

<!-- `size` sets width and height -->
<Facebook size={32} />
```

To add an icon, find it on [Iconify](https://icon-sets.iconify.design/) (or any other source), download the SVG into `src/icons/`, and make sure it uses `currentColor` for its fill or stroke. Keep `width="1em" height="1em"` so it scales with the font size by default.

## Components

> Every component is a plain `.astro` file in `src/components/`. Edit it freely.
> A component's `<script>` is bundled only into pages that use that component.

### Collapse / accordion

Native `<details>`: works without JavaScript and is accessible by default. Collapses with the same `group` form an accordion (only one open at a time).

```astro
---
import Collapse from "@components/Collapse.astro";
---

<Collapse title="Single collapse">content here</Collapse>

<Collapse title="Accordion item 1" group="faq">content here</Collapse>
<Collapse title="Accordion item 2" group="faq" expanded>content here</Collapse>
```

### Modal

Native `<dialog>`. The browser handles the focus trap, Esc, the backdrop and making the page behind it inert. Opening and closing works without our JavaScript (`commandfor`/`command` attributes). Click outside to close.

```astro
---
import Modal from "@components/Modal.astro";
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
import Offcanvas from "@components/Offcanvas.astro";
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

Put it inside the nav `<ul>`. On mobile it is an accordion. On desktop it opens on hover and click, and closes on Esc or a click outside. A dropdown that would stick out of the screen (e.g. a wide megamenu) is shifted back in automatically. See `src/components/Header.astro`.

```astro
<NavCollapse title="Offer" breakpoint="lg">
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
import Slider from "@components/Slider.astro";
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

Native `<dialog>` plus Embla (the same library as the slider) for swiping. No extra dependency. Images with the same `gallery` can be browsed with arrows, ←/→ keys or a swipe. Esc or a click next to the image closes it. Without JS, the thumbnail links to the full-size image.

```astro
---
import Lightbox from "@components/Lightbox.astro";
import demoImg from "@images/demo-img.jpg";
---

<Lightbox src={demoImg} alt="" gallery="gallery_name" sizes="(min-width: 640px) 50vw, 100vw" />
```

## Formatting and linting

[Biome](https://biomejs.dev) formats and lints `.astro`, `.ts`, `.css`, `.json` and `.md` files (config: `biome.json`). It also sorts Tailwind classes in the same order as Prettier's Tailwind plugin, using your theme from `global.css`.

- `npm run fix` formats everything and sorts classes. `npm run check` only reports.
- VS Code: install the recommended extensions (Astro, Biome, Tailwind CSS IntelliSense). `.vscode/settings.json` already makes Biome the formatter, formats on save and sorts classes on save.

Biome's support for `.astro` templates is marked experimental (`html.experimentalFullSupportEnabled`). It works on this repo, but complex `{…}` expressions in templates are sometimes indented oddly.
