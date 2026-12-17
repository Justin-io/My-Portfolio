// Shared by the homepage, structured data and the two image sitemaps.
export const gallery = [
  {
    id: 'sinova-2026-hackathon-first-place',
    title: 'SINOVA ’26 national hackathon',
    badge: 'First place',
    category: 'Hackathon',
    caption:
      'First prize at SINOVA ’26, hosted by SCMS School of Technology and Management.',
    alt: 'Hari Nandan K and his teammate receiving the first-prize certificate and cheque on stage at SINOVA ’26.',
    width: 1280,
    height: 960,
  },
  {
    id: 'nasa-space-apps-2026-global-nomination',
    title: 'NASA Space Apps Challenge 2026',
    badge: 'Global nominee',
    category: 'Earth observation',
    caption:
      'Athul and I earned a global nomination for the challenge “Harmonization of MODIS and VIIRS Hot Spots.”',
    alt: 'IES College of Engineering poster announcing the 2026 NASA Space Apps global nomination for Athul and Hari Nandan K.',
    width: 800,
    height: 875,
  },
  {
    id: 'ies-iedc-github-portfolio-session',
    title: 'GitHub and portfolio management',
    badge: 'IEDC',
    category: 'Student workshop',
    caption:
      'I introduced GitHub and portfolio management in an IEDC session at IES College of Engineering.',
    alt: 'Hari Nandan K speaking to students in a lecture hall during the IEDC GitHub and portfolio session.',
    width: 800,
    height: 800,
  },
  {
    id: 'nasa-space-apps-2025-thanay',
    title: 'NASA Space Apps Challenge 2025',
    badge: 'Local win',
    category: 'Space Apps',
    caption:
      'Thanay and I with our trophies after winning the local Space Apps event at Jyothi Engineering College.',
    alt: 'Hari Nandan K and Thanay holding trophies outdoors after the 2025 NASA Space Apps event.',
    width: 480,
    height: 640,
  },
  {
    id: 'google-devfest-akshith',
    title: 'Google DevFest',
    badge: 'DevFest',
    category: 'Developer community',
    caption: 'With Akshith in the audience at Google DevFest.',
    alt: 'Hari Nandan K and Akshith seated together in the auditorium at Google DevFest.',
    width: 1280,
    height: 720,
  },
  {
    id: 'ies-agentic-ai-vibe-coding-workshop',
    title: 'Agentic AI and vibe coding',
    badge: 'Session lead',
    category: 'Data science workshop',
    caption:
      'I led a hands-on session for the Department of CSE (Data Science) at IES College of Engineering on February 6, 2026.',
    alt: 'Workshop poster naming Hari Nandan K as session lead and listing chatbots, AI agents, automation and human supervision.',
    width: 800,
    height: 1131,
  },
  {
    id: 'jain-university-hackathon-first-place',
    title: 'Jain University national hackathon',
    badge: 'First place',
    category: 'Hackathon',
    caption:
      'On campus after winning first place at a national-level hackathon at Jain University.',
    alt: 'Hari Nandan K holding a trophy outside the Jain University building.',
    width: 800,
    height: 1066,
  },
  {
    id: 'yukthi-2026-ai-ml-project-award',
    title: 'Yukthi 2026',
    badge: 'Best AI/ML project',
    category: 'Project award',
    caption:
      'My project received the Best AI/ML Project award at Yukthi 2026 at Baselios Mathews II College of Engineering.',
    alt: 'Hari Nandan K seated at a laptop in a presentation room during Yukthi 2026.',
    width: 480,
    height: 640,
  },
].map((photo) => {
  const base = '/images/gallery/hari-nandan-k-' + photo.id;
  const previewWidth = Math.round(
    Math.min(560, (630 * photo.width) / photo.height, photo.width),
  );
  return {
    ...photo,
    url: base + '.webp',
    preview: base + '-preview.webp',
    thumbnail: base + '-thumb.webp',
    previewWidth,
  };
});
