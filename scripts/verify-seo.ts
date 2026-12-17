import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { origin, author, person } from '../src/seo/identity';
import { portfolioPaths } from '../src/seo/portfolio';
import { gallery } from '../src/data/gallery';
import {
  pages,
  posts,
  canonical,
  filePath,
  coverAlt,
  body,
} from '../src/blog/catalog';
import vercel from '../vercel.json';

const paths = new Set([...portfolioPaths, ...pages.map((p) => p.path)]);
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const imageMap = readFileSync('dist/sitemap-images.xml', 'utf8');
const home = readFileSync('dist/index.html', 'utf8');
const homePage = JSON.parse(
  home.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1],
)['@graph'].find(
  (item: Record<string, string>) => item['@id'] === origin + '/#page',
);
assert.equal(homePage.hasPart['@type'], 'ImageGallery');
assert.equal(homePage.hasPart.image.length, gallery.length);
for (const photo of gallery) {
  const url = origin + photo.url;
  const metadata = homePage.hasPart.image.find(
    (item: { contentUrl: string }) => item.contentUrl === url,
  );
  assert.equal(metadata.description, photo.alt);
  assert(
    home.includes(`href="${photo.url}"`) &&
      home.includes(`src="${photo.thumbnail}"`),
    photo.id + ' missing gallery link',
  );
  for (const path of [photo.url, photo.preview, photo.thumbnail])
    assert(existsSync('dist' + path), path);
  for (const map of [sitemap, imageMap])
    assert(map.includes(`<image:loc>${url}</image:loc>`), url);
}
for (const post of posts) {
  const html = readFileSync(`dist${post.path}/index.html`, 'utf8');
  const graph = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1],
  )['@graph'];
  const page = graph.find(
    (item: Record<string, string>) => item['@type'] === 'WebPage',
  );
  const article = graph.find(
    (item: Record<string, string>) =>
      item['@id'] === canonical(post) + '#article',
  );
  const image = origin + post.image + '.webp';
  assert.equal(page.primaryImageOfPage.contentUrl, image);
  assert.equal(page.primaryImageOfPage.caption, coverAlt(post));
  assert(
    html.includes(`alt="${coverAlt(post)}"`),
    `Missing cover alt: ${post.key}`,
  );
  for (const map of [sitemap, imageMap])
    assert(map.includes(`<image:loc>${image}</image:loc>`));
  assert.equal(article.hasPart.length, body(post).sections.length);
  for (const section of article.hasPart)
    assert(html.includes(`id="${new URL(section.url).hash.slice(1)}"`));
  assert(
    page.relatedLink.length > 0 &&
      page.relatedLink.every((url: string) =>
        html.includes(`href="${new URL(url).pathname}"`),
      ),
  );
  if (post.collection === 'research') {
    const pdf = filePath(post, 'pdf');
    const rule = vercel.headers.find((r) => r.source === pdf);
    assert.equal(
      rule?.headers.find((h) => h.key === 'Link')?.value,
      `<${canonical(post)}>; rel="canonical"`,
      pdf,
    );
    assert.equal(article.encoding.contentUrl, origin + pdf);
  }
}
const locations = Array.from(
  sitemap.matchAll(/<loc>(.*?)<\/loc>/g),
  (m) => m[1],
);
assert.deepEqual(
  locations.sort(),
  Array.from(paths, (p) => origin + p).sort(),
  'Sitemap and published routes diverged',
);
const titles = new Set(),
  descriptions = new Set();
const links = new Map<string, string[]>();
for (const path of paths) {
  const html = readFileSync(`dist${path}/index.html`, 'utf8');
  function one(pattern: RegExp) {
    const matches = [...html.matchAll(pattern)];
    assert.equal(matches.length, 1, `${path}: expected one ${pattern}`);
    return matches[0][1];
  }
  one(/<main\b[^>]*>(.*?)<\/main>/gs);
  const title = one(/<title>([^<]+)<\/title>/g);
  assert(title.includes(author) && !titles.has(title), path + ' invalid title');
  titles.add(title);
  const description = one(/<meta name="description" content="([^"]+)"/g);
  assert(
    !descriptions.has(description) && !description.endsWith('...'),
    path + ' invalid description',
  );
  descriptions.add(description);
  assert.equal(one(/<link rel="canonical" href="([^"]+)"/g), origin + path);
  assert.equal(
    one(/<meta property="og:url" content="([^"]+)"/g),
    origin + path,
  );
  const image = new URL(one(/<meta property="og:image" content="([^"]+)"/g));
  assert(
    image.origin === origin && existsSync('dist' + image.pathname),
    path + ' missing social preview',
  );
  const graph = JSON.parse(
    one(/<script type="application\/ld\+json">(.*?)<\/script>/gs),
  )['@graph'];
  assert.deepEqual(
    graph.find((n: Record<string, string>) => n['@type'] === 'Person'),
    person,
  );
  one(/<h1\b[^>]*>(.*?)<\/h1>/gs);
  const targets = Array.from(
    html.matchAll(/<a\b[^>]*\bhref="(\/[^"?#]*)/g),
    (m) => m[1],
  );
  for (const target of targets)
    assert(
      paths.has(target) || existsSync('dist' + target),
      `${path}: broken link ${target}`,
    );
  links.set(path, targets);
}
const reachable = new Set(['/']);
for (const path of reachable)
  for (const target of links.get(path) ?? [])
    if (paths.has(target)) reachable.add(target);
assert.deepEqual(
  reachable,
  paths,
  'Published pages must be reachable from the homepage',
);
console.log(
  `Verified metadata, schema identity, sitemap and crawlable links across ${paths.size} pages.`,
);
