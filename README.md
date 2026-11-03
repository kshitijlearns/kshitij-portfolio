# Kshitij — Portfolio

An editorial "thread" portfolio built with Next.js (App Router), TypeScript, Tailwind CSS v4, Framer Motion and Lenis. A single accent-coloured line draws itself as you scroll. It weaves through the hero type, loops through each section, orbits the capabilities, runs through every project world, winds into a fingerprint, and ends in a knot you can pull straight.

All copy is lorem ipsum placeholder text, kept in typed data files.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (also type-checks)
```

Every push to `main` deploys to Vercel automatically.

---

## Where things live

```
content/
  site.ts                 ← all home-page copy (hero, practice, capabilities, about, contact)
  types.ts                ← shape of every content object
  projects/
    index.ts              ← order of projects (home page + "next project" chain)
    project-one.ts …      ← one file per project
    _lorem.ts             ← shared lorem case-study body (replace per project)
app/
  globals.css             ← COLOUR TOKENS + type utilities
  fonts.ts                ← FONT TOKENS
  page.tsx                ← home page
  work/[slug]/page.tsx    ← case-study template
components/
  thread/HomeThread.tsx   ← the ONE home-page thread: joins every section's leg, draws it as you scroll
  thread/shapes.ts        ← the leg of the thread that runs through each section
  study/StudyThread.tsx   ← case-study edge thread that runs along flow diagrams
  home/WorldObjects.tsx   ← floating objects in each project world
  home/Tangle.tsx         ← "pull to untangle" knot
  Loader.tsx, Cursor.tsx, Header.tsx, Lines.tsx
```

## Editing content

- **Home page:** edit `content/site.ts`. Headings are arrays with one string per line, because each line animates separately and keeps its own indent. Keep lines short so they fit on one line.
- **A project:** edit its file in `content/projects/`.
  - `title`, `number`, `category` and `statement` appear on the home page.
  - `theme: "light" | "dark"` picks the world's background.
  - `world` picks the floating objects: `blueprint`, `assistant`, `receipts`, `documents`, `cards` or `dashboard`.
  - `map.nodes` drives the product-map diagram. Each node's `kind` is `source`, `list` or `page`.
  - Every case-study chapter has its own key. To write real content, replace `...loremStudy` with your own fields.
- **Your own world visuals:** add a kit in `components/home/WorldObjects.tsx`. Each object takes a position (`x`/`y` in %), a width, an optional rotation, a parallax `speed`, and `front: true` to sit above the giant title.

## Adding a project

1. Copy any `content/projects/project-*.ts` file and give it a new `slug` and `number`.
2. Import it in `content/projects/index.ts` and add it to the `projects` array.

## Changing colours and fonts

Colours are at the top of `app/globals.css`:

```css
--ink: #050505;    /* dark sections */
--paper: #f1eee6;  /* light sections */
--accent: #ff3b12; /* the thread + highlights */
```

Each section uses `theme-dark` or `theme-light`. Text, lines and backgrounds inside it follow automatically.

Fonts are set in `app/fonts.ts`:

- **Archivo** (variable, with a width axis) for display type
- **IBM Plex Mono** for labels
- **Mrs Saint Delafield** for the intro signature

The hero uses Archivo's expanded width (`'wdth' 114`).

## Motion & accessibility

- The intro loader shows once per browser session. It's skipped before first paint for returning visitors and for anyone with reduced motion turned on.
- With **prefers-reduced-motion**, smooth scrolling is off and every thread is drawn in full.
- The custom cursor appears only on mouse or trackpad devices.
- Also included: a skip link, focus outlines, a focus-trapped mobile menu, and landmarks with labels.

## Deploying

The project is connected to Vercel through GitHub, so every push to `main` goes live. To deploy by hand, run `vercel --prod`.
