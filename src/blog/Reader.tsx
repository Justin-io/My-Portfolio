import katex from 'katex';
import { author } from '../seo/identity';
import { displayDate, noteNumber } from './dates';
import {
  body,
  citations,
  edition,
  filePath,
  coverAlt,
  relatedReading,
  sourceIndex,
  topicPath,
  topics,
  type Entry,
} from './catalog';

function MathText({
  formula,
  display = false,
}: {
  formula: string;
  display?: boolean;
}) {
  const html = katex.renderToString(formula, {
    displayMode: display,
    throwOnError: true,
    trust: false,
  });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
function prose(text: string) {
  return text.split(/(\$[^$]+\$|\[\d+\])/g).map((s, i) => {
    if (s.startsWith('$') && s.endsWith('$') && s.length > 1)
      return <MathText key={i} formula={s.slice(1, -1)} />;
    if (/^\[\d+\]$/.test(s))
      return (
        <a key={i} className="ref-link" href={`#ref-${s.slice(1, -1)}`}>
          {s}
        </a>
      );
    return s;
  });
}
export function Reader({ post: p }: { post: Entry }) {
  const doc = body(p),
    formats = citations(p),
    research = p.collection === 'research';
  const nearby = relatedReading(p);
  let equation = 0;
  return (
    <article className="blog-banner-header">
      <progress aria-label="Reading progress" max={1} defaultValue={0} />
      <div className="story-head">
        <div>
          <a
            href={p.series ? '/life-sciences' : '/' + p.collection}
            className="back-link"
          >
            ← {p.series || (research ? 'Research notes' : 'Engineering blog')}
          </a>
          <div className="blog-banner-badge-row">
            <a className="blog-banner-badge" href={topicPath(p.category)}>
              {p.category}
            </a>
            <span className="blog-banner-reading-time">
              {p.minutes} min read · {p.level}
            </span>
          </div>
          <h1 className="blog-banner-title">{p.title}</h1>
          <div className="blog-banner-meta">
            <a href="/about" rel="author">
              {author}
            </a>
            <span>
              {research ? `Note ${noteNumber(p.id)} · ` : 'Published '}
              <time dateTime={p.published}>{p.date}</time>
            </span>
          </div>
          <p className="edition">
            {research
              ? 'Working manuscript · AI-assisted draft · Not peer reviewed'
              : p.series
                ? 'Life sciences · AI-assisted article'
                : 'Technical blog · AI-assisted revision'}
          </p>
        </div>
        <figure className="cover">
          <a href={p.image + '.webp'} aria-label="Open full cover illustration">
            <img
              width="1280"
              height="720"
              fetchPriority="high"
              src={p.image + '.webp'}
              srcSet={`${p.image}-small.webp 576w, ${p.image}.webp 1280w`}
              sizes="(max-width: 1000px) 100vw, 1000px"
              alt={coverAlt(p)}
            />
          </a>
          <figcaption>
            AI-generated concept illustration · not experimental evidence
          </figcaption>
        </figure>
      </div>
      <div className="article-body reader">
        <p className="abstract">
          <strong>{research ? 'Abstract. ' : 'In brief. '}</strong>
          {prose(p.summary)}
        </p>
        <div className="reader-tools">
          {research && (
            <a href={filePath(p, 'pdf')} download>
              Download PDF ↓
            </a>
          )}
          <a href="#cite">Cite this {research ? 'draft' : 'post'}</a>
          <a href="#references">References ({doc.references.length})</a>
        </div>
        <details className="toc">
          <summary>Contents</summary>
          <ol>
            {doc.sections.map((s, i) => (
              <li key={i}>
                <a href={'#section-' + (i + 1)}>{prose(s.heading)}</a>
              </li>
            ))}
          </ol>
        </details>
        {doc.sections.map((section, i) => (
          <section key={i} id={'section-' + (i + 1)}>
            <h2>{prose(section.heading)}</h2>
            {section.paragraphs.map((text, j) => (
              <p key={j}>{prose(text)}</p>
            ))}
            {section.equation && (
              <>
                <div className="equation" id={'eq-' + ++equation}>
                  <MathText display formula={section.equation} />
                  <a href={'#eq-' + equation}>({equation})</a>
                </div>
                <p>{prose(section.explanation!)}</p>
              </>
            )}
            {i === 1 && (
              <figure id="fig-1" className="concept">
                <div className="flow">
                  {doc.figure.labels.map((label, k) => (
                    <span key={k}>{prose(label)}</span>
                  ))}
                </div>
                <figcaption>
                  <a href="#fig-1">Figure 1.</a> {prose(doc.figure.caption)}
                </figcaption>
              </figure>
            )}
            {p.key === 'b21' && i < 4 && (
              <figure className="original">
                <a
                  href={`/images/blog/${['components', 'wiring', 'code', 'dashboard'][i]}.webp`}
                >
                  <img
                    loading="lazy"
                    alt={
                      [
                        'Project components',
                        'Retro-Bot wiring',
                        'Firmware listing',
                        'Project dashboard',
                      ][i]
                    }
                    src={`/images/blog/${['components', 'wiring', 'code', 'dashboard'][i]}.webp`}
                  />
                </a>
                <figcaption>
                  Figure {i + 2}.{' '}
                  {['Components', 'Connections', 'Firmware', 'Dashboard'][i]} ·
                  from the original project archive.
                </figcaption>
              </figure>
            )}
          </section>
        ))}
        <h2 id="references">References</h2>
        <ol className="sources">
          {doc.references.map((ref, i) => (
            <li key={i} id={'ref-' + (i + 1)}>
              <a href={ref.url}>{ref.title}</a> <span>{ref.locator}</span>
              <small className="print-url">{ref.url}</small>
            </li>
          ))}
        </ol>
        <aside className="disclosure">
          {research ? (
            'This is a working synthesis of selected literature and analytical reasoning. It does not report new experiments or claim independent peer review. '
          ) : p.series ? (
            <>
              Part of the <a href="/life-sciences">Life sciences collection</a>
              .{' '}
            </>
          ) : (
            <>
              Revised as part of the{' '}
              <time dateTime={edition}>{displayDate(edition)}</time> archive
              update.{' '}
            </>
          )}
          AI tools assisted with research, drafting and illustrations.{' '}
          <a href="/references#method">Editorial method</a>
        </aside>
        <section id="cite">
          <h2>Cite this {research ? 'working draft' : 'article'}</h2>
          <div className="reader-tools">
            {['bib', 'ris'].map((ext) => (
              <a key={ext} download href={filePath(p, ext)}>
                {ext === 'bib' ? 'BibTeX' : 'RIS'} ↓
              </a>
            ))}
          </div>
          {(['apa', 'ieee'] as const).map((style) => (
            <details className="toc" key={style}>
              <summary>{style.toUpperCase()}</summary>
              <p id={style}>{formats[style]}</p>
              <button data-copy={style}>Copy citation</button>
            </details>
          ))}
        </section>
        {nearby.length > 0 && (
          <aside className="related">
            <h2>Related reading</h2>
            {nearby.map((other) => (
              <a key={other.key} href={other.path}>
                {p.series &&
                  p.id === other.id &&
                  (research ? 'Companion article: ' : 'Research companion: ')}
                {other.title} →
              </a>
            ))}
          </aside>
        )}
      </div>
    </article>
  );
}

export function Sources() {
  return (
    <div className="article-body reader source-index">
      <h1>Source index</h1>
      <p>
        {sourceIndex.size} distinct source URLs. Open the linked articles for
        the specific sections used.
      </p>
      <h2 id="method">Editorial method</h2>
      <p>
        These are selective narrative notes, not systematic reviews. Sources
        include standards, primary studies, preprints and documentation. Where
        only an abstract is cited, it cannot establish details of the full
        method. Follow the numbered citations for the scope and limitations of
        each source.
      </p>
      <p>
        AI assisted with the literature search, writing, editing and cover
        concepts. Research notes are working drafts awaiting human review.
        Diagrams summarize arguments, not measurements. The editorial workflow
        used{' '}
        <a href="https://arxiv.org/abs/2609.00065">
          Kassis et al., Scientific Agent Skills (2026)
        </a>
        . <a href="/contact">Send a correction</a>.
      </p>
      <div className="reader-tools">
        {topics.map((t) => (
          <a key={t} href={topicPath(t)}>
            {t}
          </a>
        ))}
      </div>
      <h2>Documents &amp; related reading</h2>
      <ol className="sources">
        {[...sourceIndex.values()]
          .sort((a, b) => a.source.title.localeCompare(b.source.title))
          .map(({ source, uses }) => (
            <li key={source.url}>
              <a href={source.url}>{source.title}</a>
              {uses.map((p) => (
                <a className="used-by" key={p.key} href={p.path}>
                  Cited in: {p.title}
                </a>
              ))}
            </li>
          ))}
      </ol>
    </div>
  );
}
