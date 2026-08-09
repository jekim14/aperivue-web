# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Aperivue (아페리뷰) — medical-AI company site: marketing pages, MDX blog, and free radiology report-generator tools. Next.js 16 App Router, React 19, Tailwind 4, TypeScript. Deployed on Vercel at aperivue.com.

## Commands

- `npm run dev` — dev server
- `npm run build` — production build (there is no test suite; the build is the type check)
- `npm run lint` — ESLint

In a fresh checkout run `npm install` first — the Next.js 16 docs that AGENTS.md requires you to read live in `node_modules/next/dist/docs/`.

## Next.js 16 patterns already in use

- `src/proxy.ts` exports `proxy()` — Next 16's replacement for `middleware.ts`. It handles locale redirection.
- `params` is a Promise everywhere: `const { lang } = await params;` in pages, layouts, and `generateMetadata`.
- Route-typed helpers like `LayoutProps<"/[lang]">` are ambient globals generated into `.next/types` by dev/build — used without imports, and they only resolve after a dev/build run.

## Architecture

### i18n — everything lives under `src/app/[lang]/`

- Locales are `en` (default) and `ko`, declared in `src/app/[lang]/dictionaries.ts` (`server-only`). The root layout validates with `hasLocale()` → `notFound()` and prerenders both via `generateStaticParams`.
- `src/proxy.ts` redirects bare paths to a locale prefix: `NEXT_LOCALE` cookie if set, otherwise always `en`. Deliberately no Accept-Language detection — the audience is doctors comfortable with English.
- Two translation mechanisms coexist:
  1. **JSON dictionaries** (`src/app/[lang]/dictionaries/{en,ko}.json`) for nav and marketing pages — loaded server-side with `getDictionary(lang)` and passed down as a `dict` prop. New strings must be added to both files.
  2. **Per-locale content components** for long-form pages (skills guide): sibling `content.en.tsx` + `content.ko.tsx` files, selected in `page.tsx` based on `lang`.
- Blog posts are not dictionary-translated; a Korean version is a separate `*-ko.mdx` file with its own slug.

### Two site chromes under `[lang]`

- `(main)/` route group — marketing site + blog (`/`, `/products`, `/about`, `/blog`, `/skills`, `/skills/guide/*`), wrapped in dict-driven `Header`/`Footer` by `(main)/layout.tsx`.
- `rads/` — standalone clinical calculator apps (`/rads/birads`, `/rads/lungrads`, `/rads/tirads`) with their own `RadsHeader`/`RadsFooter` and English-only UI (no dict).

### RADS calculators (`birads`, `lungrads`, `tirads`)

Each system repeats the same module anatomy:

- `src/lib/rads/{system}.ts` — pure scoring engine: types, per-guideline scoring (e.g. ACR TI-RADS / K-TIRADS / EU-TIRADS), feature-description helpers. Runs entirely client-side, zero server calls, and cites its source publications.
- `src/app/[lang]/rads/{system}/`
  - `page.tsx` — server component: SEO metadata, page shell, and the medical disclaimer footer ("not a medical device, educational use only"). Any new tool page must keep such a disclaimer.
  - `{X}ReportGenerator.tsx` — the top-level `"use client"` component.
  - `report/` — `ReportContext.tsx` (context + `useReducer` store), `types.ts`, `reportTextGenerator.ts` (assembles the PACS-ready plain-text report).
  - `sections/` — form panels (sidebar, detail panel, impression, etc.).

### Blog

- Posts are `src/content/blog/*.mdx` with frontmatter `title`, `description`, `date`, `tags`. `src/lib/blog.ts` reads them with gray-matter + reading-time and sorts by date descending.
- Rendering: `src/components/MDXContent.tsx` (server component) compiles MDX at render time via `@mdx-js/mdx` `compile`/`run` with remark-gfm — the blog does **not** use `@next/mdx` file-based routing.
- `blog/[slug]/page.tsx` prerenders all slugs via `generateStaticParams`, derives metadata from frontmatter, and embeds BlogPosting JSON-LD.

### Styling — Tailwind 4, CSS-first

No `tailwind.config`. Design tokens are CSS variables in `src/app/globals.css`, mapped to utilities in `@theme inline` — so use token classes (`bg-surface`, `text-foreground/60`, `border-border`, `text-primary`, `bg-muted`) rather than raw palette classes. Dark mode works by redefining the variables under `prefers-color-scheme: dark`. The typography plugin is loaded with `@plugin "@tailwindcss/typography"` (`prose` classes on blog posts).

### SEO / analytics plumbing

- Root layout (`src/app/[lang]/layout.tsx`): Google Analytics (gtag), Organization JSON-LD, metadata template, Geist fonts.
- `src/app/sitemap.ts` and `src/app/robots.ts` sit outside `[lang]`.
- Redirects live in `next.config.ts`: www → apex domain, `/guide/*` → `/skills/guide/*`, `/contact` → `/about#contact` (there is no contact page — don't create one).

Path alias: `@/*` → `./src/*`.
