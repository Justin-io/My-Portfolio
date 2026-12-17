import { PROJECTS } from '../data/projects';
import { gallery } from '../data/gallery';
import {
  author,
  authorRef,
  breadcrumbs,
  origin,
  person,
  site,
  siteRef,
} from './identity';

const sections = {
  '/': [
    'Hari Nandan K — Applied AI & Systems Engineer',
    'Explore Hari Nandan K’s AI and embedded systems projects, NASA Space Apps highlights, hackathon awards, workshops, engineering blog and research notes.',
    'WebPage',
  ],
  '/about': [
    'About Hari Nandan K | Data Science & Engineering',
    'Meet Hari Nandan K, a B.Tech Data Science student in Kerala, India. Read about his engineering projects, technical notes and hardware design studies.',
    'ProfilePage',
  ],
  '/contact': [
    'Contact Hari Nandan K | Engineering Collaborations',
    'Contact Hari Nandan K about software, applied AI, data and hardware collaborations. Find his email, GitHub, LinkedIn and project inquiry form.',
    'ContactPage',
  ],
  '/projects': [
    'AI, Data & Hardware Projects | Hari Nandan K',
    'Explore engineering case studies by Hari Nandan K, from RAG evaluation and chiller telemetry to FPGA board design and a local-first assistant.',
    'CollectionPage',
  ],
  '/cybersecurity': [
    'Cybersecurity Portfolio | Hari Nandan K',
    'Explore the cybersecurity portfolio of Hari Nandan K, presented as Justin Alexia Andrew, with project notes, technical skills and IoT security interests.',
    'WebPage',
  ],
};
const projects = PROJECTS.map((project) => ({
  project,
  path: `/projects/${project.slug}`,
}));
const projectTitles: Record<string, string> = {
  voide: 'V.O.I.D.E. — Industrial Chiller Telemetry Analysis',
  'orion-x-r1': 'ORION-X R1 — FPGA Accelerator Design Study',
  jarvis: 'JARVIS — Local-First AI Assistant Architecture',
};
export const portfolioPaths = [
  ...Object.keys(sections),
  ...projects.map((p) => p.path),
];

export function portfolioSeo(path: string) {
  const project = projects.find((p) => p.path === path)?.project;
  const [title, description, type] = project
    ? [
        `${projectTitles[project.slug] ?? project.title} | ${author}`,
        project.shortDescription,
        'WebPage',
      ]
    : (sections[path as keyof typeof sections] ?? sections['/']);
  const url = origin + path;
  const image =
    origin +
    '/images/social/' +
    (project?.slug || path.slice(1) || 'home') +
    '.jpg';
  const crumbs = [{ name: 'Home', item: origin + '/' }];
  if (project) crumbs.push({ name: 'Projects', item: origin + '/projects' });
  if (path !== '/')
    crumbs.push({ name: project?.title ?? title.split(' | ')[0], item: url });
  const mainEntity = project
    ? {
        '@type': 'TechArticle',
        '@id': url + '#case-study',
        headline: project.fullName,
        description,
        author: authorRef,
        url,
        image,
        keywords: project.techStack,
        articleSection: project.category,
        citation: project.repositoryUrl,
        mainEntityOfPage: { '@id': url + '#page' },
      }
    : path === '/projects'
      ? {
          '@type': 'ItemList',
          itemListElement: projects.map(({ project, path }, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: project.title,
            url: origin + path,
          })),
        }
      : authorRef;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      site,
      {
        '@type': type,
        '@id': url + '#page',
        url,
        name: title,
        description,
        inLanguage: 'en',
        image,
        ...(path === '/'
          ? {
              hasPart: {
                '@type': 'ImageGallery',
                '@id': origin + '/#gallery',
                name: 'Hackathons, workshops and community events',
                about: authorRef,
                image: gallery.map((photo) => ({
                  '@type': 'ImageObject',
                  '@id': origin + '/#' + photo.id,
                  name: photo.title,
                  url: origin + photo.url,
                  contentUrl: origin + photo.url,
                  thumbnailUrl: origin + photo.thumbnail,
                  description: photo.alt,
                  caption: photo.caption,
                  about: authorRef,
                  width: photo.width,
                  height: photo.height,
                  encodingFormat: 'image/webp',
                })),
              },
            }
          : {}),
        isPartOf: siteRef,
        ...(path === '/' || path === '/about'
          ? {
              relatedLink: [
                '/projects',
                '/blog',
                '/research',
                '/publications',
              ].map((route) => origin + route),
            }
          : {}),
        author: authorRef,
        mainEntity,
      },
      ...(crumbs.length > 1 ? [breadcrumbs(crumbs)] : []),
    ],
  };
  const meta: Record<string, string> = {
    description,
    author,
    robots: 'index,follow,max-image-preview:large,max-snippet:-1',
    'og:title': title,
    'og:description': description,
    'og:site_name': author,
    'og:type': project ? 'article' : path === '/about' ? 'profile' : 'website',
    'og:url': url,
    'og:image': image,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': title,
    'og:image:type': 'image/jpeg',
    'og:locale': 'en_US',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': title,
  };
  return { title, url, meta, schema };
}

// Keep the server-rendered head in sync with client-side route transitions.
export function syncPortfolioSeo() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if (!portfolioPaths.includes(path)) return;
  const { title, url, meta, schema } = portfolioSeo(path);
  document.title = title;
  const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (link) link.href = url;
  for (const [key, content] of Object.entries(meta)) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    const el =
      document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`) ??
      document.createElement('meta');
    el.setAttribute(attr, key);
    el.content = content;
    if (!el.isConnected) document.head.append(el);
  }
  const json = document.querySelector('script[type="application/ld+json"]');
  if (json) json.textContent = JSON.stringify(schema);
}
