import { readFileSync, readdirSync } from 'node:fs';
import legacy from '../../content/legacy.json';
import science from '../../content/life-sciences.json';
import routes from '../../content/research-routes.json';
import covers from '../../content/covers.json';
import { origin, author } from '../seo/identity';
import { displayDate, edition } from './dates';
export { edition } from './dates';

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
  series?: 'Life sciences';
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
      const pair = science[String(id) as keyof typeof science];
      const category = pair?.[0] ?? original?.category ?? topic(id);
      const path = pair
        ? `/${collection}/${pair[collection === 'blog' ? 1 : 2]}`
        : original
          ? `/blog/${original.slug}`
          : routes[key as keyof typeof routes];
      if (!path || !covers[key as keyof typeof covers])
        throw Error(`Missing permalink or cover description: ${key}`);
      if (collection === 'blog' && !original && !pair)
        throw Error(`Missing original date for ${key}`);
      const published = original?.published ?? edition;
      const words = [
        summary,
        data.figure.caption,
        ...data.sections.flatMap((s) => [
          s.heading,
          ...s.paragraphs,
          s.explanation ?? '',
        ]),
      ]
        .join(' ')
        .replace(/\[\d+\]/g, '')
        .trim()
        .split(/\s+/).length;
      const equations = data.sections.filter((s) => s.equation).length;
      bodies.set(path, data);
      return {
        ...(pair ? { series: 'Life sciences' as const } : {}),
        id,
        key,
        title,
        summary,
        tags,
        category,
        collection,
        path,
        published,
        // Estimate prose at 210 wpm, plus a 20-second pause per display equation.
        minutes: Math.max(1, Math.ceil(words / 210 + equations / 3)),
        level:
          equations === 0
            ? 'Conceptual'
            : equations <= 2
              ? 'Applied'
              : 'Mathematical',
        image: `/images/library/${key}`,
        date: displayDate(published),
      };
    });
}
const research = load('research').sort(
  (a, b) => Number(!!b.series) - Number(!!a.series),
);
const blogs = load('blog').sort((a, b) =>
  b.published.localeCompare(a.published),
);
// Alternate the two collections in combined views, preserving each collection's order.
export const posts = Array.from(
  { length: Math.max(blogs.length, research.length) },
  (_, i) => [blogs[i], research[i]],
)
  .flat()
  .filter(Boolean);
export function body(p: Entry) {
  return bodies.get(p.path)!;
}
export const canonical = (p: Entry | Listing) => origin + p.path;
export function preview(p: Entry | Listing) {
  if ('image' in p) return origin + p.image + '.jpg';
  if (p.posts.length && p.posts.every((entry) => entry.series))
    return origin + '/images/social/' + p.path.split('/').pop() + '.jpg';
  return origin + '/images/social/blog.jpg';
}
export const topicPath = (s: string) => '/topics/' + slug(s);
export const coverAlt = (post: Entry) =>
  covers[post.key as keyof typeof covers];
const descriptions: Record<string, string> = {
  Biotechnology:
    'From cochlear implants to bioplastics, examine how sensing, materials and evidence shape the claims made about biotechnology.',
  Biology:
    'Explore the changing colors of leaves, the movement of water in trees and the ways geography and time shape the diversity of life.',
  'Molecular biology':
    'Investigate protein folding, membrane dynamics, molecular motors and circadian clocks through physical models and their limits.',
  'DNA folding':
    'Follow DNA from the double helix to chromosomes. Explore bending, supercoiling, nucleosomes and the limits of what contact maps can reveal.',
  'AI Systems':
    'From choosing when an AI agent should stop to evaluating RAG answers, these articles examine the decisions behind machine learning systems.',
  Cybersecurity:
    'Explore differential privacy, memory safety, secure boot and software assurance. Each article asks which guarantees survive real deployment conditions.',
  'Distributed Platforms':
    'Compare how Kubernetes reconciles desired state with how blockchain rollups settle claims. Both depend on what an observer can verify.',
  'Distributed Systems':
    'Read about consensus quorums, recovery in Kafka and Flink, graph-based fraud review and the trade-offs in filtered vector search.',
  'Post-quantum cryptography':
    'Start with module lattices and learning with errors, then follow ML-KEM, ML-DSA and SLH-DSA into embedded devices and long-lived infrastructure.',
  'Quantum Physics':
    'Explore quantum repeaters, decoherence, Bell tests, time crystals and qubit hardware through the questions that distinguish a model from a measurement.',
  'Quantum computing':
    'What makes a logical qubit reliable? Compare surface codes, resource estimates, quantum randomness and the assumptions behind quantum key distribution.',
  'Reflections & Projects':
    'A first-person account of building AEGIS-X at NEUROBOTS 2026, collaborating under time pressure and explaining an engineering decision during a short demo.',
  Robotics:
    'Follow the mathematics of robot motion from coordinate frames and inverse kinematics to Kalman filtering, SLAM, contact control and walking machines.',
  'Robotics & Hardware':
    'Explore embedded engineering through ESP32 projects, sensor power budgets, PCB signal integrity, real-time scheduling and battery state estimation.',
  'Soft robotics':
    'How do flexible machines move and sense contact? Compare continuum mechanics, hyperelastic materials, compliant grippers and electronic skin.',
  'Systems & Cloud':
    'Trace software across boundaries: Rust borrowing, React Server Components, WebAssembly portability and the path from a passing build to a safe rollout.',
  'Theoretical Physics':
    'From galactic rotation curves to quantum gravity, these articles separate observational evidence from assumptions about matter, space and time.',
};
export const topics = [...new Set(posts.map((p) => p.category))].sort();
export const listings: Listing[] = [
  {
    path: '/life-sciences',
    title: 'Life sciences',
    summary:
      'Explore biotechnology, biology, molecular biology and DNA folding. Each introductory article is paired with a deeper, source-cited research draft.',
    posts: posts.filter((p) => p.series),
  },
  {
    path: '/blog',
    title: 'Engineering blog',
    summary:
      'Articles on biotechnology, biology, data, software and electronics, with project notes and explanations of the physical principles behind them.',
    posts: posts.filter((p) => p.collection === 'blog'),
  },
  {
    path: '/research',
    title: 'Research notes',
    summary:
      'Explore research notes on life sciences, quantum computing, cryptography, robotics and soft machines. AI-assisted drafts, not peer-reviewed papers.',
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
    summary: descriptions[category],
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
// Curated reading sequences connect introductory posts and related research.
const readingPaths = [
  'b10 r01 r02 r03 r04 r05 r06',
  'b10 r07 r08 r13 r14 r15 b35',
  'b01 b29 r12 r15 r17',
  'b26 b27 b28 b30 r09 r10 r11',
  'b04 b07 b08 b12 b16 b23 b24 b25',
  'b20 b23 b26 b30',
  'b02 b14 b31 b36 r26',
  'b06 b32 b38 r18 r24 r25 r27',
  'b03 b18 b33 r16 r19 r23',
  'b11 b19 b34 b37 r20 r21 r22',
  'b05 b22 b38 b40 b41 b42 b46',
  'b09 b11 b15 b17 b18 b43 b44',
  'b39 b40 b41 b43 b45',
  'b13 b21 b48 b50 b51 r40',
  'b47 b54 b55 r32 r33 r34 r35',
  'b49 b50 b52 b53 b54 r07',
  'r28 r29 r30 r31 r32 r39',
  'r33 r34 r35 r40 r41',
  'r31 r36 r37 r38 r39 r51',
  'r37 r42 r49 r50 r52 r53 r55',
  'r42 r43 r44 r45 r46 r47 r48',
  'r45 r51 r53 r54 r55',
].map((group) => group.split(' '));

export function relatedReading(post: Entry) {
  const groups = readingPaths.filter((group) => group.includes(post.key));
  function score(other: Entry) {
    if (post.series && other.series && other.id === post.id) return 100;
    if (post.series && other.category === post.category)
      return 15 - Math.abs(post.id - other.id);
    const shared = groups.filter((group) => group.includes(other.key));
    const overlap = other.tags.filter((tag) => post.tags.includes(tag)).length;
    return (
      overlap * 4 +
      shared.reduce(
        (total, group) =>
          total +
          10 -
          Math.abs(group.indexOf(post.key) - group.indexOf(other.key)),
        0,
      )
    );
  }
  return posts
    .filter((other) => other !== post && score(other) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
}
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
