export const origin = 'https://justinalexia.vercel.app';
export const author = 'Hari Nandan K';
export const person = {
  '@type': 'Person',
  '@id': origin + '/#author',
  name: author,
  alternateName: ['Hari Nandan K.', 'Harinandan K', 'Justin-io'],
  url: origin + '/about',
  image: origin + '/images/me.webp',
  description:
    'Data science student in Kerala, India, working on applied AI, data engineering and embedded systems. Writes about cryptography, robotics and physics.',
  mainEntityOfPage: { '@id': origin + '/about#page' },
  sameAs: [
    'https://github.com/Justin-io',
    'https://www.linkedin.com/in/hari-nandan-k',
  ],
  knowsAbout: [
    'Applied AI',
    'Data engineering',
    'Retrieval-augmented generation',
    'Industrial telemetry',
    'Embedded systems',
    'FPGA design',
  ],
};
export const authorRef = { '@id': person['@id'] };
export const site = {
  '@type': 'WebSite',
  '@id': origin + '/#website',
  url: origin + '/',
  name: author,
  alternateName: 'Hari Nandan K — Engineering Portfolio',
  inLanguage: 'en',
  publisher: authorRef,
  creator: authorRef,
  hasPart: ['blog', 'research', 'projects', 'publications'].map((path) => ({
    '@id': origin + '/' + path + '#page',
  })),
};
export const siteRef = { '@id': site['@id'] };
export function breadcrumbs(items: { name: string; item: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      ...item,
    })),
  };
}
