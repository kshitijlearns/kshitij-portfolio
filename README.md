# Kshitij — Portfolio

An editable portfolio template: dark, editorial and minimal. It's built with Next.js (App Router), TypeScript, Tailwind CSS v4, Framer Motion and Lenis.

All copy lives in typed data files. Everything in `[brackets]` is placeholder text for you to replace.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (also type-checks)
npm run start    # serve the production build
```

---

## Project structure

```
content/
  site.ts              ← all home-page + global copy (hero, capabilities, about, contact…)
  types.ts             ← the shape of every content object (TypeScript checks your edits)
  projects/
    index.ts           ← list + order of projects
    project-one.ts     ← one file per case study
    project-two.ts
    project-three.ts
app/
  globals.css          ← DESIGN TOKENS (colours, spacing, animations)
  fonts.ts             ← FONT TOKENS
  layout.tsx           ← skip link, header, smooth scroll, footer
  page.tsx             ← home page
  work/[slug]/page.tsx ← case-study template (static pages generated from content)
components/            ← UI (you shouldn't need to touch these to edit content)
```

## Editing content

- **Home page & global copy:** edit `content/site.ts`. That covers your name, initials (the header logo), hero headline, capabilities list, about bio and facts, email and social links.
- **About photo:** put an image in `/public` (e.g. `public/me.jpg`) and set:
  ```ts
  photo: { src: "/me.jpg", alt: "Portrait of Kshitij", width: 1200, height: 1500 },
  ```
  Leave it as `null` to show the empty placeholder frame.
- **Case studies:** edit the files in `content/projects/`. Each section of the case-study page maps to one key:

  | Page section                | Key in project file               |
  | --------------------------- | --------------------------------- |
  | Hero (`01 / Category`)      | `number`, `category`, `title`, `summary` |
  | Animated product map        | `diagram` (array of `{ label, detail? }`) |
  | Meta row                    | `meta.role`, `meta.scope`, `meta.responsibilities` |
  | Overview / Problem          | `overview`, `problem`             |
  | Define (3 principle cards)  | `define.principles`               |
  | Structure (pipeline)        | `structure.steps`, `structure.caption` |
  | Key decisions               | `decisions.items[]` → `thinking / decision / result` |
  | Solution journeys           | `solution.journeys[]` with `layout: "cards"` or `"steps"` |
  | Outcome & learnings         | `outcome.body`, `outcome.learnings` |
  | Success criteria            | `success.metrics[]` → `value / label / description` |

  The `diagram` nodes drive three things: the looping product map on the case study, the hover preview on the home page, and the "Next project" link. You can use as many nodes as you like.

## Adding a project

1. Copy `content/projects/project-one.ts` to e.g. `content/projects/my-new-project.ts`.
2. Rename the export (`export const myNewProject`), and set a unique `slug` (this becomes `/work/my-new-project`) and a `number`.
3. Register it in `content/projects/index.ts`:
   ```ts
   import { myNewProject } from "./my-new-project";
   export const projects = [projectOne, projectTwo, projectThree, myNewProject];
   ```
   The array order is the order on the home page and in the "Next project" chain, which wraps around to the start.

To remove a project, delete its file and its entry in the array.

## Changing colours

All colours are CSS variables at the top of `app/globals.css`:

```css
:root {
  --bg: #0b0b0a;       /* background */
  --surface: #141412;  /* cards, menu overlay */
  --fg: #ecebe6;       /* text */
  --muted: #8d8b84;    /* secondary text */
  --line: rgb(236 235 230 / 0.12);
  --accent: #c8f24a;   /* the one accent colour */
  --accent-fg: #0b0b0a;/* text on top of the accent */
}
```

They're exposed to Tailwind as `bg-bg`, `text-fg`, `text-muted`, `border-line`, `text-accent`, `bg-surface` and so on, so changing a value updates the whole site. Also update `themeColor` in `app/layout.tsx` and the colours in `app/icon.svg` (the favicon).

## Changing fonts

Fonts are loaded in `app/fonts.ts` with `next/font`:

- `serif` → display headings (`font-display`), currently **Instrument Serif**
- `sans` → body text (`font-sans`), currently **Inter**
- `mono` → labels such as `02 / Overview` (`font-mono`), currently **JetBrains Mono**

To swap one, change the import and the call. For example:

```ts
import { Fraunces } from "next/font/google";
export const serif = Fraunces({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
```

Keep the `variable` names as they are. For self-hosted fonts, use `next/font/local` with the same `variable`.

## Motion & accessibility

- Smooth scrolling (Lenis) and every looping animation turn off when the visitor has **prefers-reduced-motion** enabled. Framer Motion follows the same setting through `MotionConfig reducedMotion="user"`.
- Above-the-fold content animates in with CSS (`.rise`, `.page-enter`), so it paints before JavaScript loads. That's better for LCP and works without JS.
- Included: a skip-to-content link, visible `:focus-visible` outlines in the accent colour, and a menu overlay with a focus trap that closes on Escape and returns focus to the button. The study nav uses `aria-current`, and the diagrams have text alternatives.

## Deploying to Vercel

**Option A: dashboard.** Push to GitHub, go to [vercel.com/new](https://vercel.com/new) and import the repo. Vercel detects Next.js automatically, and every push to `main` redeploys.

**Option B: CLI.**

```bash
npm i -g vercel
vercel login
vercel link            # create / link the project
vercel git connect     # auto-deploy on every push
vercel --prod          # first production deploy
```

After deploying, set `metadata.url` in `content/site.ts` to your live URL. Open Graph and canonical links use it.
