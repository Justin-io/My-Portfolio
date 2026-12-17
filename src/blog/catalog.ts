import { readFileSync, readdirSync } from 'node:fs';
import legacy from '../../content/legacy.json';
import { origin, author } from '../seo/identity';

export type Section = {
  heading: string;
  paragraphs: string[];
  equation?: string;
  explanation?: string;
};
export type Source = { title: string; url: string; locator: string };
export type Manuscript = {
  id: number;
  title: string;
  summary: string;
  tags: string[];
  sections: Section[];
  references: Source[];
  figure: { labels: string[]; caption: string };
};
export type Entry = {
  id: number;
  key: string;
  title: string;
  summary: string;
  tags: string[];
  category: string;
  collection: 'blog' | 'research';
  path: string;
  image: string;
  published: string;
  date: string;
  minutes: number;
  level: string;
};
export type Listing = {
  path: string;
  title: string;
  summary: string;
  posts: Entry[];
};
export const edition = '2026-12-17';
const researchTopics = [
  'Post-quantum cryptography',
  'Quantum computing',
  'Cybersecurity',
  'Robotics',
  'Soft robotics',
];
function topic(id: number) {
  return researchTopics[
    id <= 8 || id === 13 || id === 14
      ? 0
      : id <= 15
        ? 1
        : id <= 27
          ? 2
          : id <= 41
            ? 3
            : 4
  ];
}
export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
const bodies = new Map<string, Manuscript>();
function load(collection: Entry['collection']): Entry[] {
  const root = `content/${collection}`;
  return readdirSync(root)
    .filter((f) => /^\d\d\.json$/.test(f))
    .sort()
    .map((file) => {
      const data: Manuscript = JSON.parse(
        readFileSync(`${root}/${file}`, 'utf8'),
      );
      const { id, title, summary, tags } = data;
      const key = collection[0] + file.slice(0, 2);
      if (id !== parseInt(file, 10))
        throw Error(`Incorrect publication ID: ${file}`);
      const original =
        collection === 'blog'
          ? legacy.find((p) => Number(p.id) === id)
          : undefined;
      const category = original?.category ?? topic(id);
      const path = `/${collection}/${original?.slug ?? slug(title)}`;
      const published = original?.published ?? edition;
      const words = data.sections
        .flatMap((s) => s.paragraphs)
        .join(' ')
        .split(/\s+/).length;
      const equations = data.sections.filter((s) => s.equation).length;
      bodies.set(path, data);
      return {
        id,
        key,
        title,
        summary,
        tags,
        category,
        collection,
        path,
        published,
        minutes: Math.max(1, Math.ceil(words / 210)),
        level:
          equations === 0
            ? 'Conceptual'
            : equations <= 2
              ? 'Applied'
              : 'Mathematical',
        image: `/images/library/${key}`,
        date: new Date(published).toLocaleDateString('en-US', {
          timeZone: 'UTC',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };
    });
}
export const posts = [
  ...load('research'),
  ...load('blog').sort((a, b) => b.published.localeCompare(a.published)),
];
export function body(p: Entry) {
  return bodies.get(p.path)!;
}
export const canonical = (p: Entry | Listing) => origin + p.path;
export const preview = (p: Entry | Listing) =>
  origin + ('image' in p ? p.image + '.jpg' : '/images/social/blog.jpg');
export const topicPath = (s: string) => '/topics/' + slug(s);
export const topics = [...new Set(posts.map((p) => p.category))].sort();
export const listings: Listing[] = [
  {
    path: '/blog',
    title: 'Engineering blog',
    summary:
      'Technical articles and project notes on data, software, electronics and the physical principles behind them.',
    posts: posts.filter((p) => p.collection === 'blog'),
  },
  {
    path: '/research',
    title: 'Research notes',
    summary:
      'Independent working manuscripts on quantum computing, cryptography, trustworthy systems, robotics and soft machines. AI-assisted drafts, not peer-reviewed papers.',
    posts: posts.filter((p) => p.collection === 'research'),
  },
  {
    path: '/publications',
    title: 'Publication library',
    summary:
      'Search the complete collection of engineering articles and research notes by Hari Nandan K. Browse by topic, year or mathematical depth.',
    posts,
  },
  {
    path: '/references',
    title: 'Source index',
    summary:
      'Papers, standards and technical documentation cited in this collection, with links back to the articles that use them.',
    posts,
  },
  ...topics.map((category) => ({
    path: topicPath(category),
    title: category,
    summary: `Writing on ${category.toLowerCase()} by Hari Nandan K. Explore the questions, mathematical models and sources behind each article.`,
    posts: posts.filter((p) => p.category === category),
  })),
];
export const pages = [...listings, ...posts];
export const sourceIndex = new Map<string, { source: Source; uses: Entry[] }>();
for (const p of posts)
  for (const source of body(p).references) {
    const ref = sourceIndex.get(source.url) ?? { source, uses: [] };
    if (!ref.uses.includes(p)) ref.uses.push(p);
    sourceIndex.set(source.url, ref);
  }

export const filePath = (p: Entry, ext: string) => `/downloads/${p.key}.${ext}`;
export function citations(p: Entry) {
  const url = canonical(p),
    year = p.published.slice(0, 4),
    date = new Date(p.published).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  const kind =
    p.collection === 'research'
      ? 'Working manuscript, AI-assisted draft'
      : 'Technical blog';
  const title = p.title.replace(/[&%#_$]/g, '\\$&');
  return {
    bib: `@misc{Hari${year}${p.key},\n  author = {{${author}}},\n  title = {{${title}}},\n  year = {${year}},\n  howpublished = {\\url{${url}}},\n  note = {${kind}},\n  url = {${url}}\n}\n`,
    ris: `TY  - ELEC\r\nTI  - ${p.title}\r\nAU  - ${author}\r\nDA  - ${p.published.replaceAll('-', '/')}\r\nPY  - ${year}\r\nUR  - ${url}\r\nN1  - ${kind}\r\nER  - \r\n`,
    apa: `${author}. (${year}, ${date.replace(', ' + year, '')}). ${p.title} [${kind}]. ${url}`,
    ieee: `${author}, “${p.title},” ${kind}, ${date}. [Online]. Available: ${url}`,
  };
}
