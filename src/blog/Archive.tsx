import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Search, X } from 'lucide-react';
import type { Listing } from './catalog';
import { displayDate, edition, noteNumber } from './dates';

export function BlogNavigation({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, []);
  return (
    <header className="publication-nav glass-nav">
      <a className="wordmark" href="/">
        HK <span>·</span> Hari Nandan K.
      </a>
      <nav
        aria-label="Primary"
        id="links"
        className={open ? 'links active' : 'links'}
      >
        {Object.entries({
          '/projects': 'Work',
          '/blog': 'Blog',
          '/research': 'Research',
          '/publications': 'Library',
          '/references': 'Sources',
          '/about': 'About',
        }).map(([href, label]) => (
          <a
            key={href}
            href={href}
            aria-current={
              path === href
                ? 'page'
                : path.startsWith(href + '/')
                  ? 'location'
                  : undefined
            }
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="nav-end">
        <a href="/contact" className="liquid-pill-action">
          Get in Touch
        </a>
        <button
          className="menu-toggle"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="links"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
export function Archive({ listing }: { listing: Listing }) {
  const { posts, title, summary } = listing;
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const groups = ['category', 'collection', 'year', 'level'] as const;
  const labels = {
    category: 'All topics',
    collection: 'Both collections',
    year: 'All years',
    level: 'All math levels',
  };
  const entries = posts.map((p) => ({ ...p, year: p.published.slice(0, 4) }));
  const matches = entries.filter(
    (p) =>
      groups.every((k) => !filters[k] || p[k] === filters[k]) &&
      query
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((term) =>
          [p.title, p.summary, p.category, ...p.tags]
            .join(' ')
            .toLowerCase()
            .includes(term),
        ),
  );
  return (
    <>
      <section className="blog-hero">
        <div>
          <span className="blog-hero-label">
            {listing.path === '/blog'
              ? 'Engineering journal'
              : listing.path === '/research'
                ? 'Working manuscripts'
                : 'Publications'}{' '}
            · {posts.length}
            {['/research', '/life-sciences'].includes(listing.path) && (
              <>
                {' '}
                · <time dateTime={edition}>{displayDate(edition)}</time> edition
              </>
            )}
          </span>
          <h1 className="blog-hero-title">{title}.</h1>
        </div>
        <p className="blog-hero-subtitle">
          {summary}
          {['/publications', '/research', '/blog'].includes(listing.path) && (
            <a href="/life-sciences" className="series-link">
              Explore life sciences <ArrowUpRight size={15} />
            </a>
          )}
        </p>
      </section>
      {listing.path === '/life-sciences' && (
        <nav className="topic-links" aria-label="Life science topics">
          {['Biotechnology', 'Biology', 'Molecular biology', 'DNA folding'].map(
            (name) => (
              <a
                key={name}
                href={'/topics/' + name.toLowerCase().replaceAll(' ', '-')}
              >
                {name} ↗
              </a>
            ),
          )}
        </nav>
      )}
      <div className="archive-bar">
        <div className="blog-search-box">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            className="blog-search-input"
            aria-label="Search articles"
            placeholder="Search articles"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span role="status">{matches.length} results</span>
        </div>
        <div className="library-options">
          {groups.map((k) => {
            const options = [...new Set(entries.map((p) => p[k]))].sort();
            if (options.length === 1) return null;
            return (
              <select
                key={k}
                aria-label={labels[k]}
                value={filters[k] || ''}
                onChange={(e) =>
                  setFilters({ ...filters, [k]: e.target.value })
                }
              >
                <option value="">{labels[k]}</option>
                {options.map((o) => (
                  <option key={o} value={o}>
                    {o === 'research'
                      ? 'Research drafts'
                      : o === 'blog'
                        ? 'Blog'
                        : o}
                  </option>
                ))}
              </select>
            );
          })}
          <button
            disabled={!query && !Object.values(filters).some(Boolean)}
            onClick={() => {
              setQuery('');
              setFilters({});
            }}
          >
            Reset
          </button>
        </div>
      </div>
      <div className="blog-grid-pro">
        {matches.map((p, i) => (
          <a className="blog-card-pro" key={p.key} href={p.path}>
            <div className="blog-card-image-wrapper">
              <img
                src={p.image + '-small.webp'}
                alt=""
                width={576}
                height={324}
                loading={i < 3 ? 'eager' : 'lazy'}
                className="blog-card-image"
              />
            </div>
            <div className="blog-card-content">
              <div className="blog-meta-pro">
                <span>{p.category}</span>
                <span>{p.minutes} min read</span>
              </div>
              <h2 className="blog-title-pro">{p.title}</h2>
              <p className="blog-excerpt-pro">{p.summary}</p>
              <div className="blog-read-more">
                {p.collection === 'research' ? (
                  <span className="note-number">
                    Research note {noteNumber(p.id)}
                  </span>
                ) : p.series ? (
                  <span className="note-number">
                    Life sciences · {noteNumber(p.id - 55)}
                  </span>
                ) : (
                  <time dateTime={p.published}>{p.date}</time>
                )}
                <span>
                  {p.collection === 'research'
                    ? 'Working draft'
                    : 'Read article'}{' '}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </div>
            </div>
          </a>
        ))}
        {!matches.length && (
          <p className="empty">
            No matches. Try another keyword or reset the filters.
          </p>
        )}
      </div>
    </>
  );
}
