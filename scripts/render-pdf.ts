import { chromium } from 'playwright-core';
import { origin } from '../src/seo/identity';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { body, posts, filePath, canonical } from '../src/blog/catalog';

// Print local, server-rendered content. Never depend on third-party CDN fonts or scripts.
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
});
const fingerprints: Record<string, string> = {};
try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.emulateMedia({ media: 'print' });
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    return route.fulfill({ path: 'dist' + url.pathname });
  });
  mkdirSync('public/downloads', { recursive: true });
  for (const post of posts.filter((p) => p.collection === 'research')) {
    await page.goto(origin + post.path + '/index.html');
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const wide = await page
      .locator('.katex-display')
      .evaluateAll(
        (nodes) =>
          nodes.filter((n) => n.scrollWidth > n.clientWidth + 3).length,
      );
    if (wide)
      console.warn(`${post.key}: ${wide} wide equations, inspect print output`);
    await page.pdf({
      path: 'public' + filePath(post, 'pdf'),
      format: 'A4',
      preferCSSPageSize: true,
      tagged: true,
      outline: true,
      displayHeaderFooter: true,
      headerTemplate:
        '<div style="font:9px Arial;margin-left:19mm;letter-spacing:1.4px">HARI NANDAN K &nbsp; / &nbsp; RESEARCH NOTES &nbsp; · &nbsp; WORKING DRAFT</div>',
      footerTemplate: `<div style="font:8px Arial;width:100%;margin:0 19mm;display:flex;justify-content:space-between"><span>${canonical(post)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
    });
    const file = 'public' + filePath(post, 'pdf');
    fingerprints[post.key] = createHash('sha256')
      .update(JSON.stringify(body(post)))
      .update(readFileSync(file))
      .digest('hex');
  }
  writeFileSync(
    'editorial/pdf-hashes.json',
    JSON.stringify(fingerprints, null, 2) + '\n',
  );
  console.log(`Exported ${Object.keys(fingerprints).length} manuscript PDFs.`);
} finally {
  await browser.close();
}
