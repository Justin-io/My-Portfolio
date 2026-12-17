import { renderToString } from 'react-dom/server';
import {
  author,
  authorRef,
  person,
  site,
  siteRef,
  breadcrumbs,
  origin,
} from '../seo/identity';
import { Archive, BlogNavigation } from './Archive';
import { Reader, Sources } from './Reader';
import {
  body,
  canonical,
  edition,
  filePath,
  preview,
  coverAlt,
  relatedReading,
  sourceIndex,
  topics,
  topicPath,
  type Entry,
  type Listing,
} from './catalog';

const safeJson = (value: unknown) =>
  JSON.stringify(value).replaceAll('<', '\\u003c');
export function renderBlog(
  page: Entry | Listing,
  client: string,
  css: string[],
) {
  const post = 'collection' in page ? page : null;
  const listing = 'posts' in page ? page : null;
  const sourcePage = page.path === '/references';
  const preprint = post?.collection === 'research';
  const imageText = post ? coverAlt(post) : page.title;
  const title = `${page.title} | ${author}`;
  const url = canonical(page),
    image = preview(page),
    description = page.summary;
  const crumbs = [{ name: 'Home', item: origin + '/' }];
  if (
    post?.series ||
    (listing &&
      listing.path.startsWith('/topics/') &&
      listing.posts.every((p) => p.series))
  ) {
    crumbs.push({ name: 'Life sciences', item: origin + '/life-sciences' });
    if (post)
      crumbs.push({
        name: post.category,
        item: origin + topicPath(post.category),
      });
  } else if (post)
    crumbs.push({
      name: preprint ? 'Research notes' : 'Engineering blog',
      item: origin + '/' + post.collection,
    });
  crumbs.push({ name: page.title, item: url });
  const entity = post
    ? {
        '@type': preprint ? ['Article', 'TechArticle'] : 'BlogPosting',
        '@id': url + '#article',
        headline: page.title,
        description,
        url,
        image: { '@id': url + '#cover' },
        thumbnailUrl: image,
        abstract: description,
        isAccessibleForFree: true,
        isPartOf: { '@id': origin + '/' + post.collection + '#page' },
        about: {
          '@type': 'Thing',
          name: post.category,
          url: origin + topicPath(post.category),
        },
        timeRequired: `PT${post.minutes}M`,
        wordCount: body(post)
          .sections.flatMap((s) => s.paragraphs)
          .join(' ')
          .trim()
          .split(/\s+/).length,
        hasPart: body(post).sections.map((s, i) => ({
          '@type': 'WebPageElement',
          name: s.heading,
          url: url + '#section-' + (i + 1),
        })),
        datePublished: post.published,
        dateModified: edition,
        author: authorRef,
        publisher: authorRef,
        mainEntityOfPage: { '@id': url + '#page' },
        inLanguage: 'en',
        articleSection: post.category,
        keywords: post.tags,
        creativeWorkStatus: preprint ? 'Draft' : 'Published',
        citation: body(post).references.map((r) => ({
          '@type': 'CreativeWork',
          name: r.title,
          url: r.url,
        })),
        ...(preprint
          ? {
              encoding: {
                '@type': 'MediaObject',
                encodingFormat: 'application/pdf',
                contentUrl: origin + filePath(post, 'pdf'),
              },
            }
          : {}),
      }
    : {
        '@type': 'ItemList',
        '@id': url + '#list',
        itemListElement: sourcePage
          ? Array.from(sourceIndex.values())
              .sort((a, b) => a.source.title.localeCompare(b.source.title))
              .map(({ source }, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: source.title,
                url: source.url,
              }))
          : listing!.posts.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: p.title,
              url: canonical(p),
            })),
      };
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
        author: authorRef,
        isPartOf: siteRef,
        ...(post ? { relatedLink: relatedReading(post).map(canonical) } : {}),
        mainEntity: { '@id': entity['@id'] },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          '@id': url + '#cover',
          url: post ? origin + post.image + '.webp' : image,
          contentUrl: post ? origin + post.image + '.webp' : image,
          caption: imageText,
          width: post ? 1280 : 1200,
          height: post ? 720 : 630,
          ...(post
            ? {
                digitalSourceType:
                  'http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia',
              }
            : {}),
        },
      },
      entity,
      breadcrumbs(crumbs),
    ],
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
            title="Hari Nandan K — Publications"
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
          <meta property="og:image:alt" content={imageText} />
          <meta property="og:image:type" content="image/jpeg" />
          <meta property="og:locale" content="en_US" />
          {post && (
            <>
              <meta
                property="article:published_time"
                content={post.published}
              />
              <meta property="article:modified_time" content={edition} />
              <meta property="article:author" content={origin + '/about'} />
              <meta property="article:section" content={post.category} />
              {post.tags.map((t) => (
                <meta key={t} property="article:tag" content={t} />
              ))}
            </>
          )}
          {post && preprint && (
            <>
              <meta name="citation_title" content={page.title} />
              <meta name="citation_author" content={author} />
              <meta
                name="citation_publication_date"
                content={post.published.replaceAll('-', '/')}
              />
              <meta
                name="citation_pdf_url"
                content={origin + filePath(post, 'pdf')}
              />
              <meta name="citation_abstract" content={description} />
              <meta name="citation_language" content="en" />
            </>
          )}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={title} />
          <meta name="twitter:description" content={description} />
          <meta name="twitter:image" content={image} />
          <meta name="twitter:image:alt" content={imageText} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
          />
          <meta name="theme-color" content="#000000" />
          {css.map((href) => (
            <link key={href} href={href} rel="stylesheet" />
          ))}
        </head>
        <body>
          <div id="blog-navigation" data-path={page.path}>
            <BlogNavigation path={page.path} />
          </div>
          {post ? (
            <main>
              <Reader post={post} />
            </main>
          ) : sourcePage ? (
            <main>
              <Sources />
            </main>
          ) : (
            <>
              <main id="archive">
                <Archive listing={listing!} />
              </main>
              <script
                id="catalog"
                type="application/json"
                dangerouslySetInnerHTML={{ __html: safeJson(listing) }}
              />
            </>
          )}
          <footer>
            {listing && !sourcePage && (
              <nav aria-label="Browse topics" className="topic-links">
                {topics.map((topic) => (
                  <a key={topic} href={topicPath(topic)}>
                    {topic}
                  </a>
                ))}
              </nav>
            )}
            © 2026 Hari Nandan K. ·{' '}
            <a href="/publications">Publication library</a> ·{' '}
            <a href="/feed.xml">RSS</a>
          </footer>
          <script type="module" src={client} />
        </body>
      </html>,
    )
  );
}
