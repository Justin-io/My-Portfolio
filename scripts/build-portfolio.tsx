import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { portfolioPaths, portfolioSeo } from '../src/seo/portfolio';
import { externalStyles } from '../src/seo/styles';
import { origin } from '../src/seo/identity';
import Portfolio from '../src/pages/Portfolio';
import CyberSecurity from '../src/pages/CyberSecurity';

const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'));
const template = readFileSync('dist/index.html', 'utf8');
for (const path of portfolioPaths) {
  const cyber = path === '/cybersecurity';
  const { title, url, meta, schema } = portfolioSeo(path);
  const head = renderToStaticMarkup(
    <>
      <title>{title}</title>
      <link rel="canonical" href={url} />
      <link rel="author" href={origin + '/about'} />
      {Object.entries(meta).map(([key, content]) =>
        key.startsWith('og:') ? (
          <meta key={key} property={key} content={content} />
        ) : (
          <meta key={key} name={key} content={content} />
        ),
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replaceAll('<', '\\u003c'),
        }}
      />
      <link
        rel="stylesheet"
        href={
          '/' +
          manifest[
            cyber ? 'src/styles/cybersecurity.css' : 'src/styles/portfolio.css'
          ].file
        }
      />
      <link
        rel="modulepreload"
        href={
          '/' +
          manifest[
            cyber ? 'src/pages/CyberSecurity.tsx' : 'src/pages/Portfolio.tsx'
          ].file
        }
      />
      {cyber && (
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      )}
      {externalStyles(cyber).map((href) => (
        <link rel="stylesheet" href={href} key={href} />
      ))}
    </>,
  );
  const content = renderToString(
    cyber ? <CyberSecurity /> : <Portfolio path={path} />,
  );
  let html = template
    .replace(/<title>[\s\S]*?<\/script>/, () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`);
  if (cyber)
    html = html
      .replace(' class="dark"', '')
      .replace(/<body class="[^"]+">/, '<body>');
  else
    html = html.replace(
      '</head>',
      `<noscript><style>#root [style*="opacity:0"] {opacity:1!important;transform:none!important;filter:none!important} [data-role-remainder]{position:static;width:auto;height:auto;clip:auto} .typing-cursor{display:none}</style></noscript></head>`,
    );
  const dir = path === '/' ? 'dist' : 'dist' + path;
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + '/index.html', html);
}
writeFileSync(
  'dist/404.html',
  `<!doctype html><html lang="en"><head><title>Page not found | Hari Nandan K</title><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><h1>Page not found</h1><a href="/">Hari Nandan K</a> · <a href="/projects">Projects</a> · <a href="/blog">Blog</a></body></html>`,
);
writeFileSync(
  'dist/cyb.htm',
  `<!doctype html><html lang="en"><head><title>Cybersecurity | Hari Nandan K</title><link rel="canonical" href="${origin}/cybersecurity"><meta http-equiv="refresh" content="0;url=/cybersecurity"><script>location.replace('/cybersecurity'+location.search+location.hash)</script></head><body><a href="/cybersecurity">Cybersecurity</a></body></html>`,
);
console.log(`Rendered ${portfolioPaths.length} portfolio routes`);
