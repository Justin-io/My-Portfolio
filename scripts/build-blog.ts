import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { renderBlog } from '../src/blog/render';
import {
  canonical,
  posts,
  pages,
  citations,
  edition,
  filePath,
} from '../src/blog/catalog';
import { origin } from '../src/seo/identity';
import { gallery } from '../src/data/gallery';
import vercel from '../vercel.json';
const entry = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))[
  'src/blog/client.tsx'
];
const xml = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
function write(path: string, content: string) {
  const file = 'dist' + path;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}
const paths = new Set<string>();
for (const p of pages) {
  if (paths.has(p.path) || !/^\/[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(p.path))
    throw Error(`Invalid or duplicate path ${p.path}`);
  paths.add(p.path);
  if ('key' in p) {
    for (const suffix of ['.jpg', '.webp', '-small.webp'])
      if (!existsSync('public' + p.image + suffix))
        throw Error('Missing image ' + p.image);
    for (const ext of ['bib', 'ris'] as const)
      write(filePath(p, ext), citations(p)[ext]);
  }
  try {
    write(
      p.path + '/index.html',
      renderBlog(
        p,
        '/' + entry.file,
        entry.css.map((f: string) => '/' + f),
      ),
    );
  } catch (err) {
    throw Error(`Rendering ${p.path}`, { cause: err });
  }
}
for (const { source, destination } of vercel.redirects.filter((r) =>
  r.source.startsWith('/blog'),
)) {
  if (!paths.has(destination))
    throw Error(`Legacy URL no longer resolves: ${source}`);
  write(
    source,
    `<!doctype html><html lang="en"><head><title>Moved</title><link rel="canonical" href="${origin}${destination}"><meta http-equiv="refresh" content="0;url=${destination}"><script>location.replace('${destination}'+location.search+location.hash)</script></head><body><a href="${destination}">Continue reading</a></body></html>`,
  );
}
const sitemap = (entries: string[]) =>
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.join('\n')}\n</urlset>`;
const homeImages = gallery
  .map(
    (photo) =>
      `<image:image><image:loc>${origin}${photo.url}</image:loc></image:image>`,
  )
  .join('');
const homeUrl = `<url><loc>${origin}/</loc>${homeImages}</url>`;
const base = readFileSync('public/sitemap.xml', 'utf8').replace(
  `<url><loc>${origin}/</loc></url>`,
  homeUrl,
);
const urls = pages.map(
  (p) =>
    `<url><loc>${canonical(p)}</loc><lastmod>${edition}</lastmod>${'key' in p ? `<image:image><image:loc>${origin}${p.image}.webp</image:loc></image:image>` : ''}</url>`,
);
write(
  '/sitemap.xml',
  sitemap([
    base.slice(base.indexOf('<url>'), base.indexOf('</urlset>')),
    ...urls,
  ]),
);
for (const section of ['blog', 'research'])
  write(
    `/sitemap-${section}.xml`,
    sitemap(urls.filter((_, i) => pages[i].path.startsWith('/' + section))),
  );
write(
  '/sitemap-images.xml',
  sitemap([homeUrl, ...urls.filter((url) => url.includes('<image:image>'))]),
);
write(
  '/sitemap-life-sciences.xml',
  sitemap(
    urls.filter((_, i) => {
      const page = pages[i];
      return 'key' in page ? !!page.series : page.posts.every((p) => p.series);
    }),
  ),
);
const items = posts
  .slice()
  .sort((a, b) => b.published.localeCompare(a.published))
  .map(
    (p) =>
      `<item><title>${xml(p.title)}</title><link>${canonical(p)}</link><guid>${canonical(p)}</guid><pubDate>${new Date(p.published).toUTCString()}</pubDate><category>${xml(p.category)}</category><description>${xml(p.summary)}</description></item>`,
  );
write(
  '/feed.xml',
  `<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>Hari Nandan K — Publications</title><link>${origin}/publications</link><description>Technical articles and research drafts</description>${items.join('\n')}</channel></rss>`,
);
console.log(
  `Rendered ${posts.length} articles and ${pages.length - posts.length} indexes.`,
);
