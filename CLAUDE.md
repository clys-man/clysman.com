# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal site and blog (clysman.com): a static Astro 7 site forked from AstroPaper, with Tailwind CSS v4, strict TypeScript, Pagefind search and Portuguese/English content.

## Commands

The project uses pnpm (`pnpm-lock.yaml`).

- `pnpm install`
- `pnpm dev`: dev server
- `pnpm build`: `astro check` (the only type check), `astro build`, Pagefind indexing of `dist/`, then a copy of the index to `public/pagefind/`
- `pnpm preview`: serve the built site
- `pnpm lint`: ESLint; `console.*` is an error
- `pnpm format` / `pnpm format:check`: Prettier. `.prettierignore` is an allowlist (`src/`, `public/`, `.github/` and a few root files)
- `pnpm sync`: regenerate content collection types after schema changes

There is no test suite. Verify changes with `pnpm lint`, `pnpm format:check` and `pnpm build`. `.github/workflows/ci.yml` runs all three on pushes to `main` and on pull requests.

Search only works in `dev` after at least one `pnpm build`.

Three versions are held back on purpose: `@pagefind/default-ui` is pinned to 1.5.0 (1.5.2 and 1.6.0 always show English labels), `katex` must match the version `rehype-katex` uses (0.16.x), because posts load its stylesheet, and TypeScript stays on 6.0 until `@astrojs/check` and `typescript-eslint` support 7.

## Architecture

`@/*` maps to `src/*`. Global behavior (site metadata, page sizes, timezone, feature toggles) lives in `SITE` in `src/config.ts`; social and share links are in `src/constants.ts`.

### Two languages

Portuguese (`pt_BR`) is the default and is served at the root. English is served under `/en/`.

- **Routes are duplicated.** `src/pages/` holds Portuguese and `src/pages/en/` holds English, including `rss.xml.ts` and the per-post OG image route. A page or routing change usually needs both.
- **Content is split** into the `blog_pt` and `blog_en` collections (`src/data/blog/{pt,en}/`), which share one schema in `src/content.config.ts`.
- **Shared components and layouts derive the language from the URL** with `getLangFromUrl`, then pick strings (`useTranslations`), links (`getLocalizedPath`) and the collection (`getCollectionName`) from it. Page files under `src/pages/` often name their collection directly.
- **Translations of a post are paired by file path**: the same subdirectory and filename in `pt/` and `en/`. An optional `slug` in the frontmatter changes only the URL. `PostDetails.astro` uses this to show the per-post language switcher. The header selector and the `hreflang` tags use `getLocalizedPages()` (`src/utils/`), which falls back to the post or tag list when a page has no translation.
- New UI strings go in both `en` and `pt_BR` in `src/i18n/ui.ts`.

### Posts

- Post URLs come from `getPath()` (`src/utils/getPath.ts`): subdirectories (e.g. `2025/`) become URL segments, and files or directories starting with `_` are left out of the URL. Files starting with `_` are not loaded at all.
- `getPath()` returns no language prefix, so wrap it in `getLocalizedPath()` when building links. That helper also adds the final slash: the host redirects URLs without it.
- `postFilter` hides drafts and, outside dev, posts scheduled further ahead than `SITE.scheduledPostMargin`. Every route applies it, so a scheduled post only appears in the first build after its date.
- Sorting uses `modDatetime`, falling back to `pubDatetime`.

### Markdown

Configured in `astro.config.ts`: KaTeX math (`PostDetails.astro` loads its stylesheet only in posts with formulas), Shiki with custom filename and notation (diff/highlight) transformers, and a collapsible table of contents. The TOC is generated only under a heading written in English (`## Table of contents`), in Portuguese posts too.

## Deployment

The `Dockerfile` builds the site and serves `dist/` with nginx. `docker-compose.yml` is for development only: it runs the dev server on port 4321 from the mounted source.

## Commits

Conventional Commits (`cz.yaml`, Commitizen).
