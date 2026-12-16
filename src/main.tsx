import { createRoot } from 'react-dom/client';
import App from './App.tsx';

import { resolveEntry } from './utils/entry';

const { cyber, redirect } = resolveEntry(new URL(location.href));
if (redirect) history.replaceState(null, '', redirect);
if (cyber) {
  document.documentElement.classList.remove('dark');
  document.body.className = '';
  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute('href', `${location.origin}/cybersecurity`);
}

const stylesheets = cyber
  ? [
      'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700&family=Share+Tech+Mono&display=swap',
      'https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css',
    ]
  : [
      'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap',
    ];
for (const href of stylesheets) {
  document.head.append(
    Object.assign(document.createElement('link'), { rel: 'stylesheet', href }),
  );
}

createRoot(document.getElementById('root')!).render(<App cyber={cyber} />);
