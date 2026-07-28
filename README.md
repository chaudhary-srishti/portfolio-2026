# Portfolio

A single-page portfolio for a front-end-focused full-stack engineer working on
AI, multi-agent, and workflow interfaces. The whole page renders itself the way
an LLM emits a response: each fold streams in token by token on first scroll,
and widget cards (charts, stat rows, a live chat demo) mount mid-stream rather
than after. It's a design motif, not a real model call, the page ships as static
content.

## Tech stack

- **[Next.js 16](https://nextjs.org)** (App Router, Turbopack)
- **React 19** + **TypeScript**
- **Tailwind CSS v4** (via PostCSS) alongside hand-written CSS in `app/globals.css`
- **[iconsax-react](https://iconsax-react.pages.dev/)** for icons (Linear variant, `currentColor`)
- **[next/font](https://nextjs.org/docs/app/building-your-application/optimizing/fonts)** self-hosting Inter and Newsreader
- **[next/og](https://nextjs.org/docs/app/api-reference/functions/image-response)** for the generated social share image

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
app/
  layout.tsx           Root layout, fonts, and page metadata (title, OG/Twitter)
  page.tsx             The single-page portfolio and its streaming animation logic
  globals.css          Design tokens and all component styles
  opengraph-image.tsx  Generated 1200×630 social share card
public/
  resume.pdf           Résumé linked from the CTA (add this file)
```

## Motion

Every fold streams in on first scroll into view, animating once per session and
resolving instantly if the reader scrolls past. `prefers-reduced-motion` is
respected: the type-in is skipped and the fully resolved page renders at once.

## Deployment

Deploys to [Vercel](https://vercel.com) with no configuration.

The generated Open Graph image needs an absolute site URL. On Vercel this is
detected automatically; anywhere else, set the deployed origin so social
previews resolve:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```
