# Creative AI portfolio implementation plan

**Goal** — Help a recruiter see what creative and engineering judgments Sihyeong made and inspect the resulting work.

**Architecture** — A localized Next.js server page presents the four stories. Serve review media from same-origin static files and use native video controls. No new package is needed.

**Spec** — [Creative AI portfolio](../specs/2026-12-02-creative-ai-portfolio.md)

## Implementation

- [x] Add the cleared YOZORA excerpt and poster, published LoadPath still and reviewed music interface image to `public/media/creative-ai/`.
- [x] Add `src/app/[locale]/creative-ai/page.tsx` with localized decision narratives, accessible descriptions, related links and share metadata. Add a link on the hiring profile and register the route in the sitemap.
- [x] Run repository type checking, lint, tests and the production build. Exercise Korean and English, desktop and phone, including video playback, links, language alternatives, media dimensions, overflow and browser errors. Inspect saved screenshots.

## Review focus

- Preserve the LoadPath vertical framing on narrow screens.
- Keep the muted video user-initiated and offer its visual sequence in the caption.
- Identify music measurements as an observation on one render.
- Keep rejected and in-review footage distinct from published work.
- Confirm source files and UI details contain only cleared material.
