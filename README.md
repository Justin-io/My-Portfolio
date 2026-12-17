# Hari Nandan K. — Portfolio

React, TypeScript and Vite. The main portfolio (`/`, `/projects`, `/projects/:slug`, `/about`, `/contact`) and cybersecurity portfolio (`/cybersecurity`, formerly `/cyb.htm`) load separate styles and components.

Use Node.js 20.19+ or 22.12+. Run `npm ci` and `npm run dev` to start locally.

Run `npm test`, `npm run lint` and `npm run build` before deployment. `npm run preview` serves the production build in `dist/`.

Edit pages in `src/pages`, project content in `src/data`, and shared media in `public/images`. Keep `public/sitemap.xml` in sync with published routes. `src/seo/identity.ts` defines the canonical domain and author identity shared by all pages. `scripts/build-portfolio.tsx` renders the portfolio routes before the blog build. `scripts/verify-seo.ts` checks the published HTML, metadata, social images, sitemap and internal link graph on every production build.

## Research archive

`/publications` combines `/blog` and `/research`. The `/topics/<topic>` indexes and `/references` point back to the relevant articles. The renderer generates full HTML with KaTeX, diagrams, citation links and metadata at build time. Only navigation and filters hydrate in the browser. The navigation glass and typefaces are shared with the main portfolio.

Edit `content/{blog,research}/NN.json` using the `Manuscript` shape in `src/blog/catalog.ts`. This structured format keeps equations, references, diagrams and prose together without executable manuscript markup. Inline citations use `[1]`, `[2]` in reference order. Mark inline mathematics with dollar signs; put bare LaTeX and its explanation in the two display fields. `content/legacy.json` and `content/research-routes.json` preserve URLs independently of titles. For new research, also add the PDF's canonical Link header in `vercel.json`. Supply a descriptive illustration caption in `content/covers.json` and add the article to the appropriate reading path in `catalog.ts`. The edition date is set in `catalog.ts`.

Keep the `bNN` or `rNN` WebP cover, smaller WebP and JPEG preview in `public/images/library`. With Chromium installed (`CHROMIUM_PATH` defaults to `/usr/bin/chromium`), run `npm run papers` after research edits. Inspect and commit `public/downloads/*.pdf` and `editorial/pdf-hashes.json` together. CI builds use those static files and do not need Chromium. `npm run build` generates citation files, sitemaps and RSS; checks include PDF/content fingerprints, citation numbering, routing and ownership verification files. `npm run preview` serves the complete output, including generated downloads.

## Editorial status

`/life-sciences` groups paired primers and research notes. The topic and two permanent slugs for each pair are in `content/life-sciences.json`; the primary files use matching IDs under `content/blog` and `content/research`. Add corresponding canonical PDF headers and covers as above. `PDF_INCREMENTAL=1 npm run papers` reuses exact content/PDF matches when adding new articles; use a full export for template or print-style changes. `/sitemap-life-sciences.xml` contains the edition, its four topic pages and the individual publications.

The 2026-12-17 edition is an AI-assisted revision of the original blog and a set of working research notes. The latter are selective analyses, not peer-reviewed publications or reports of new laboratory work. `editorial/changes.json` records rewrite decisions and `editorial/source-access/` records source retrieval (including exclusions, abstract-only checks and publisher metadata). Availability, matching titles and equation rendering do not constitute scientific validation; human author review is outstanding. Illustrations are AI-generated conceptual artwork, not observations. Source material and existing personal project illustrations remain attributed in the reader. The editorial workflow used [Kassis et al., Scientific Agent Skills (2026)](https://arxiv.org/abs/2609.00065).
