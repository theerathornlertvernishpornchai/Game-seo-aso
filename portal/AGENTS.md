<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Galaxsys frontend and SEO

- Use `frontend-app-builder` to develop visual concepts for significant redesigns, and `frontend-design` to refine the typography, spacing, and visual hierarchy. Use actual Thai headlines and game screenshots to judge desktop and mobile layouts. Keep portrait game screenshots legible and use SVG icons for navigation.
- Keep the main journey focused on reading news. Game demos open from the relevant articles, and the homepage does not show a game catalog.
- Use `web-design-guidelines` to review responsive behavior, keyboard navigation, focus, and contrast after frontend changes.
- Use `seo-audit` for SEO work. Check canonical URLs, titles, `NewsArticle` markup, and whether published articles appear in the sitemap. Treat Search Console data and live crawl checks as separate evidence.
