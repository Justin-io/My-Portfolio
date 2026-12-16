# Hari Nandan K. — Portfolio

React, TypeScript and Vite. The main portfolio (`/`, `/projects`, `/projects/:slug`, `/about`, `/contact`) and cybersecurity portfolio (`/cybersecurity`, formerly `/cyb.htm`) load separate styles and components.

Use Node.js 20.19+ or 22.12+. Run `npm ci` and `npm run dev` to start locally.

Run `npm test`, `npm run lint` and `npm run build` before deployment. `npm run preview` serves the production build in `dist/`.

Edit pages in `src/pages`, project content in `src/data`, and shared media in `public/images`. Keep `public/sitemap.xml` in sync with published routes. `src/seo/identity.ts` defines the canonical domain and author identity shared by all pages. `scripts/build-portfolio.tsx` renders the portfolio routes before the blog build. `scripts/verify-seo.ts` checks the published HTML, metadata, social images, sitemap and internal link graph on every production build.

## Research archive

`/blog` and `/blog/<slug>` are rendered to HTML by React at build time. Only the interactive navigation and archive filters hydrate in the browser. Article bodies are React components in `src/blog/articles/`, named after their stable slugs in `src/blog/posts.json`.

For each article, keep its SVG banner and 1200×630 JPEG sharing image in `public/images/blog/` as `blog<ID>.svg` and `blog<ID>.jpg`. Map `/blog/blog<ID>.html` to the canonical route in `vercel.json`. The build validates aliases, slugs, previews and descriptions, appends the archive to the production sitemap and creates `/feed.xml`. Run `npm run preview` to check the generated site.
