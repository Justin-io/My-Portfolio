import { useEffect, useState } from 'react';
import posts from './posts.json';

export type Post = (typeof posts)[number];
export const pathFor = (post?: Post) => (post ? `/blog/${post.slug}` : '/blog');
const categories = [
  'All Topics',
  ...Array.from(new Set(posts.map((p) => p.category))).sort(),
];

export function BlogNavigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(scrollY > 50);
    const move = (e: MouseEvent) => {
      document
        .querySelectorAll<HTMLElement>('.cursor, .cursor-follower')
        .forEach((el) => {
          el.dataset.active = 'true';
          el.style.left = `${e.clientX}px`;
          el.style.top = `${e.clientY}px`;
          el.classList.toggle(
            'hover',
            !!(e.target as Element).closest('a,button'),
          );
        });
    };
    update();
    window.addEventListener('scroll', update);
    window.addEventListener('mousemove', move);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('mousemove', move);
    };
  }, []);
  return (
    <>
      <div className="cursor" />
      <div className="cursor-follower" />
      <nav id="navbar" className={scrolled ? 'scrolled' : ''}>
        <div className="nav-container">
          <div className="logo">JA</div>
          <ul className={'nav-links' + (open ? ' active' : '')}>
            <li>
              <a className="nav-link" href="/">
                Home
              </a>
            </li>
            <li>
              <a className="nav-link" href="/about">
                About Me
              </a>
            </li>
            <li>
              <a className="nav-link" href="/projects">
                Projects
              </a>
            </li>
            <li>
              <a className="nav-link active" href="/blog">
                Blog
              </a>
            </li>
            <li>
              <a className="nav-link" href="/resume.pdf">
                Resume
              </a>
            </li>
          </ul>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className={'menu-toggle' + (open ? ' active' : '')}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>
    </>
  );
}

export function Archive() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState(categories[0]);
  const matches = posts.filter(
    (p) =>
      (topic === categories[0] || topic === p.category) &&
      [p.title, p.category, p.excerpt, ...p.tags]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <section className="blog-hero">
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span className="blog-hero-label">
            {posts.length} RESEARCH ARTICLES BY HARI NANDAN K
          </span>
          <h1 className="blog-hero-title">
            Insights &amp;
            <br />
            Research
          </h1>
          <p className="blog-hero-subtitle">
            Exploring the frontiers of Theoretical Physics, Zero-Trust
            Cybersecurity, Autonomous AI Swarms, and Hardware Systems. Grounded
            in formal mathematics and production code.
          </p>
        </div>
      </section>
      <div className="blog-search-wrapper">
        <div className="blog-search-box">
          <i className="fas fa-search" />
          <input
            type="search"
            className="blog-search-input"
            aria-label="Search articles"
            placeholder={`Search ${posts.length} technical papers, algorithms, tags, or topics...`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span role="status">
            {matches.length} paper{matches.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>
      <div className="blog-filters-container">
        {categories.map((name, i) => (
          <button
            key={name}
            className={'blog-filter-btn' + (topic === name ? ' active' : '')}
            aria-pressed={topic === name}
            onClick={() => setTopic(name)}
          >
            {name}{' '}
            <span className="blog-count-badge">
              {i === 0
                ? posts.length
                : posts.filter((p) => p.category === name).length}
            </span>
          </button>
        ))}
      </div>
      <div className="blog-grid-pro">
        {matches.map((p, i) => (
          <a
            key={p.id}
            className="blog-card-pro"
            href={pathFor(p)}
            style={{ animationDelay: `${Math.min(i * 0.03, 0.4)}s` }}
          >
            <div className="blog-card-image-wrapper">
              <img
                className="blog-card-image"
                width="1200"
                height="630"
                loading={i < 3 ? 'eager' : 'lazy'}
                src={`/images/blog/blog${p.id}.svg`}
                alt=""
              />
              <span className="blog-badge-pro">{p.category}</span>
            </div>
            <div className="blog-card-content">
              <div className="blog-meta-pro">
                <time dateTime={p.published}>
                  <i className="far fa-calendar" /> {p.date}
                </time>
                <span>•</span>
                <span>
                  <i className="far fa-clock" /> {p.read_time} min read
                </span>
              </div>
              <h2 className="blog-title-pro">{p.title}</h2>
              <p className="blog-excerpt-pro">{p.excerpt}</p>
              <div className="blog-read-more">
                Read Analysis <i className="fas fa-arrow-right" />
              </div>
            </div>
          </a>
        ))}
        {!matches.length && (
          <p className="empty">
            No matching research papers found. Try adjusting your search
            keywords or switching category filters.
          </p>
        )}
      </div>
    </>
  );
}
