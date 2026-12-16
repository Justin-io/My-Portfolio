import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { renderBlog, canonical, origin, preview } from '../src/blog/render';
import { pathFor } from '../src/blog/Archive';
import posts from '../src/blog/posts.json';
import vercel from '../vercel.json';

const entry = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))[
  'src/blog/client.tsx'
];
const xml = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
function write(path: string, data: string) {
  const file = 'dist' + path;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
}

const urls = new Set<string>();
const descriptions = new Set<string>();
for (const post of [undefined, ...posts]) {
  const path = pathFor(post);
  const legacy = post ? `/blog/blog${post.id}.html` : '/blog.html';
  if (urls.has(path) || !/^\/blog(\/[a-z0-9-]+)?$/.test(path))
    throw Error(`Invalid or duplicate path ${path}`);
  if (
    !vercel.redirects.some(
      (r) => r.source === legacy && r.destination === path && r.permanent,
    )
  )
    throw Error(`Missing redirect for ${legacy}`);
  if (!existsSync('dist' + new URL(preview(post)).pathname))
    throw Error(`Missing preview for ${path}`);
  if (post) {
    if (!post.excerpt.trim() || descriptions.has(post.excerpt))
      throw Error(`Missing or duplicate description for ${path}`);
    descriptions.add(post.excerpt);
    const banner = readFileSync(`dist/images/blog/blog${post.id}.svg`, 'utf8');
    if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[\da-f]+;)/i.test(banner))
      throw Error(`Invalid XML entity in ${path} banner`);
  }
  urls.add(path);
  write(
    path + '/index.html',
    await renderBlog(
      post,
      '/' + entry.file,
      entry.css.map((f: string) => '/' + f),
    ),
  );
  // Static hosts without HTTP redirect rules also support legacy bookmarks.
  write(
    legacy,
    `<!doctype html><html lang="en"><head><title>Moved</title><link rel="canonical" href="${canonical(post)}"><meta http-equiv="refresh" content="0;url=${path}"><script>location.replace('${path}'+location.search+location.hash)</script></head><body><a href="${path}">Continue reading</a></body></html>`,
  );
}
const base = readFileSync('public/sitemap.xml', 'utf8');
write(
  '/sitemap.xml',
  base.replace(
    '</urlset>',
    Array.from(urls, (path) => `  <url><loc>${origin}${path}</loc></url>`).join(
      '\n',
    ) + '\n</urlset>',
  ),
);
const items = [...posts]
  .sort((a, b) => b.published.localeCompare(a.published))
  .map(
    (post) =>
      `<item><title>${xml(post.title)}</title><link>${canonical(post)}</link><guid>${canonical(post)}</guid><pubDate>${new Date(post.published).toUTCString()}</pubDate><category>${xml(post.category)}</category><description>${xml(post.excerpt)}</description></item>`,
  );
write(
  '/feed.xml',
  `<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>Hari Nandan K — Insights &amp; Research</title><link>${canonical()}</link><description>Technical writing and project notes by Hari Nandan K</description>${items.join('\n')}</channel></rss>`,
);
console.log(
  `Rendered ${posts.length} articles, archive, legacy redirects, sitemap and RSS.`,
);
