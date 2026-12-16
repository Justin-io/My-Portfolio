import { renderToString } from 'react-dom/server';
import type { ReactNode } from 'react';
import { Archive, BlogNavigation, pathFor, type Post } from './Archive';
import posts from './posts.json';

import {
  origin,
  author,
  person,
  site,
  siteRef,
  authorRef,
  breadcrumbs,
} from '../seo/identity';
export { origin };
const home = { name: 'Home', item: origin + '/' };
const archive = { name: 'Insights & Research', item: origin + '/blog' };
export const canonical = (post?: Post) => origin + pathFor(post);
export const preview = (post?: Post) =>
  origin +
  (post ? `/images/blog/blog${post.id}.jpg` : '/images/social/blog.jpg');

function Article({ post, children }: { post: Post; children: ReactNode }) {
  const index = posts.findIndex((p) => p.slug === post.slug);
  const prev = posts[(index + 1) % posts.length];
  const next = posts[(index + posts.length - 1) % posts.length];
  return (
    <article className="blog-banner-header">
      <div className="blog-banner-glow" />
      <a href="/blog" className="back-link">
        <i className="fas fa-arrow-left" /> Back to Knowledge Base
      </a>
      <div className="blog-banner-badge-row">
        <span className="blog-banner-badge">
          {post.id === '22' ? 'Hackathons & Reflections' : post.category}
        </span>
        <span className="blog-banner-reading-time">
          <i className="far fa-clock" /> {post.read_time} min read
        </span>
      </div>
      <h1 className="blog-banner-title">{post.title}</h1>
      <div className="blog-banner-meta">
        <time dateTime={post.published}>
          <i className="far fa-calendar" /> {post.date}
        </time>
        <span>
          <i className="far fa-user" />{' '}
          <a href="/about" rel="author" style={{ color: 'inherit' }}>
            {author}
          </a>
        </span>
        <span>
          <i className="fas fa-microchip" /> Lab Ref: 2026-B
          {post.id.padStart(2, '0')}
        </span>
      </div>
      <div className="blog-banner-visual">
        <img
          src={`/images/blog/blog${post.id}.svg`}
          fetchPriority="high"
          alt={post.title}
          className="article-featured-image"
        />
      </div>
      <div className="article-body">
        {children}
        <div className="blog-nav-row">
          <a
            className="blog-nav-btn"
            href={pathFor(prev)}
            aria-label={`Previous: ${prev.title}`}
          >
            <i className="fas fa-chevron-left" /> Previous Article
          </a>
          <a className="blog-nav-btn" href="/blog">
            <i className="fas fa-th-large" /> All Articles
          </a>
          <a
            className="blog-nav-btn"
            href={pathFor(next)}
            aria-label={`Next: ${next.title}`}
          >
            Next Article <i className="fas fa-chevron-right" />
          </a>
        </div>
      </div>
    </article>
  );
}

export async function renderBlog(
  post: Post | undefined,
  client: string,
  css: string[],
) {
  const title = `${post?.title ?? archive.name} | ${author}`;
  const description =
    post?.excerpt ??
    `Read ${posts.length} articles by ${author} on theoretical physics, cybersecurity, AI systems, distributed platforms, and robotics.`;
  const url = canonical(post);
  const image = preview(post);
  const crumbs = post
    ? [home, archive, { name: post.title, item: url }]
    : [home, archive];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      site,
      {
        '@type': post ? 'WebPage' : 'CollectionPage',
        '@id': url + '#page',
        url,
        name: title,
        description,
        isPartOf: siteRef,
        author: authorRef,
        mainEntity: { '@id': url + (post ? '#article' : '#blog') },
      },
      post
        ? {
            '@type': 'BlogPosting',
            '@id': url + '#article',
            headline: post.title,
            description,
            url,
            mainEntityOfPage: { '@id': url + '#page' },
            image,
            author: authorRef,
            publisher: authorRef,
            datePublished: post.published,
            articleSection: post.category,
            keywords: post.tags,
            inLanguage: 'en',
            isPartOf: {
              '@type': 'Blog',
              '@id': archive.item + '#blog',
              url: archive.item,
              name: archive.name,
            },
          }
        : {
            '@type': 'Blog',
            '@id': url + '#blog',
            name: archive.name,
            description,
            url,
            author: authorRef,
            blogPost: posts.map((p) => ({
              '@type': 'BlogPosting',
              headline: p.title,
              url: canonical(p),
              datePublished: p.published,
              author: authorRef,
              image: preview(p),
            })),
          },
      breadcrumbs(crumbs),
    ],
  };
  const Body = post
    ? (await import(`./articles/${post.slug}.tsx`)).default
    : null;
  const math = {
    tex: {
      inlineMath: [
        ['$', '$'],
        ['\\(', '\\)'],
      ],
      displayMath: [
        ['$$', '$$'],
        ['\\[', '\\]'],
      ],
      processEscapes: true,
    },
    chtml: { scale: 1.02 },
  };
  return (
    '<!doctype html>' +
    renderToString(
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{title}</title>
          <meta name="description" content={description} />
          <meta name="author" content={author} />
          <meta
            name="robots"
            content="index,follow,max-image-preview:large,max-snippet:-1"
          />
          <link rel="canonical" href={url} />
          <link rel="author" href={origin + '/about'} />
          <link
            rel="alternate"
            type="application/rss+xml"
            title={archive.name}
            href={origin + '/feed.xml'}
          />
          <link rel="icon" href="/images/20240421_174638.webp" />
          <meta property="og:type" content={post ? 'article' : 'website'} />
          <meta property="og:site_name" content={author} />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:url" content={url} />
          <meta property="og:image" content={image} />
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />
          <meta property="og:image:alt" content={title} />
          {post && (
            <>
              <meta
                property="article:published_time"
                content={post.published}
              />
              <meta property="article:section" content={post.category} />
              <meta property="article:author" content={origin + '/about'} />
              {post.tags.map((tag) => (
                <meta key={tag} property="article:tag" content={tag} />
              ))}
            </>
          )}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={title} />
          <meta name="twitter:description" content={description} />
          <meta name="twitter:image" content={image} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replaceAll('<', '\\u003c'),
            }}
          />
          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossOrigin="anonymous"
          />
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          />
          <link
            rel="stylesheet"
            href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          />
          {css.map((href) => (
            <link key={href} rel="stylesheet" href={href} />
          ))}
          {post && ['21', '22'].includes(post.id) && (
            <link rel="stylesheet" href={`/blog-styles/post${post.id}.css`} />
          )}
          {post && (
            <>
              <script
                dangerouslySetInnerHTML={{
                  __html: `window.MathJax=${JSON.stringify(math)}`,
                }}
              />
              <script
                defer
                src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"
              />
            </>
          )}
        </head>
        <body>
          <div id="blog-navigation">
            <BlogNavigation />
          </div>
          {post ? (
            <main>
              <Article post={post}>
                <Body />
              </Article>
            </main>
          ) : (
            <main id="archive">
              <Archive />
            </main>
          )}
          <footer>
            © 2026 Hari Nandan K. Theoretical Physics &amp; Cybersecurity
            Research{post ? '' : ' Archives'}.
          </footer>
          <script type="module" src={client} />
        </body>
      </html>,
    )
  );
}
