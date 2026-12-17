import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { posts, body, filePath, sourceIndex } from '../src/blog/catalog';
import legacy from '../content/legacy.json';
import science from '../content/life-sciences.json';

const hashes = JSON.parse(readFileSync('editorial/pdf-hashes.json', 'utf8'));
const covers = new Set<string>();
const paragraphs = new Map<string, string>();
let citations = 0,
  formulas = 0;
for (const type of ['research', 'blog']) {
  const ids = new Set(
    posts.filter((p) => p.collection === type).map((p) => p.id),
  );
  for (let i = 1; i <= 55; i++) assert(ids.has(i), `Missing ${type} ${i}`);
  for (const id of Object.keys(science))
    assert(ids.has(Number(id)), `Missing ${type} ${id}`);
}
for (const post of posts) {
  const { key, path } = post;
  const doc = body(post);
  const html = readFileSync(`dist${path}/index.html`, 'utf8');
  const published = legacy.find(
    (record) => record.id === String(post.id),
  )?.published;
  if (post.collection === 'blog' && !post.series)
    assert.equal(post.published, published, key + ' changed publication date');
  if (post.series) {
    const companion = posts.find(
      (p) => p.collection !== post.collection && p.id === post.id,
    );
    assert(
      companion && html.includes(`href="${companion.path}"`),
      key + ' missing companion',
    );
  }
  assert(
    html.includes(`dateTime="${post.published}"`) ||
      html.includes(`datetime="${post.published}"`),
    key + ' missing byline date',
  );
  assert(
    html.includes(`"datePublished":"${post.published}"`),
    key + ' schema date mismatch',
  );
  assert(
    html.includes(`"timeRequired":"PT${post.minutes}M"`),
    key + ' reading time mismatch',
  );
  assert(
    doc.figure.labels.length === 3 &&
      doc.figure.caption &&
      doc.tags.length &&
      doc.sections.length >= 3,
    key + ' incomplete content',
  );
  assert(doc.references.length >= 2, key + ' lacks supporting sources');
  assert(
    !/class="katex-error"|\b(TBD|TODO|lorem ipsum)\b/i.test(html),
    key + ' invalid markup',
  );
  for (const section of doc.sections) {
    assert(
      section.heading && section.paragraphs.length,
      key + ' empty section',
    );
    if (section.equation) {
      assert(section.explanation, key + ' undefined equation');
      formulas++;
    }
    for (const para of section.paragraphs) {
      assert(para.trim(), key + ' blank paragraph');
      if (para.length < 160) continue;
      assert(
        !paragraphs.has(para),
        `${key} duplicates a paragraph from ${paragraphs.get(para)}`,
      );
      paragraphs.set(para, key);
    }
  }
  const refs = new Set(
    Array.from(html.matchAll(/class="ref-link" href="#ref-(\d+)"/g), (m) =>
      Number(m[1]),
    ),
  );
  assert.deepEqual(
    refs,
    new Set(doc.references.map((_, i) => i + 1)),
    key + ' citation mismatch',
  );
  for (const ref of doc.references) {
    assert(
      ref.title && ref.locator && new URL(ref.url).protocol === 'https:',
      key + ' invalid source ' + ref.url,
    );
    citations++;
  }
  const cover = createHash('sha256')
    .update(readFileSync(`dist${post.image}.jpg`))
    .digest('hex');
  assert(!covers.has(cover), key + ' duplicate cover');
  covers.add(cover);
  for (const ext of ['bib', 'ris'])
    assert(
      readFileSync('dist' + filePath(post, ext), 'utf8').includes(path),
      key + ' invalid citation download',
    );
  if (post.collection === 'research') {
    const pdf = readFileSync('dist' + filePath(post, 'pdf'));
    assert(pdf.subarray(0, 5).toString() === '%PDF-', key + ' missing PDF');
    assert.equal(
      createHash('sha256')
        .update(JSON.stringify(doc))
        .update(pdf)
        .digest('hex'),
      hashes[key],
      key + ' PDF is stale: run npm run papers',
    );
  } else if (!post.series)
    assert(
      legacy.some(
        (p) => path === '/blog/' + p.slug && Number(p.id) === post.id,
      ),
      key + ' changed legacy URL',
    );
}
for (const name of ['BingSiteAuth.xml', 'google0c0b6a0a9cb04e15.html'])
  assert(readFileSync('public/' + name).equals(readFileSync('dist/' + name)));
console.log(
  `Checked ${posts.length} publications, ${formulas} display equations, ${citations} references, ${sourceIndex.size} distinct URLs, ${covers.size} covers and ${Object.keys(hashes).length} PDFs.`,
);
