import { externalStyles } from './seo/styles';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { loadApp } from './App';

import { resolveEntry } from './utils/entry';

const { cyber, redirect } = resolveEntry(new URL(location.href));
if (redirect) history.replaceState(null, '', redirect);
if (cyber) {
  document.documentElement.classList.remove('dark');
  document.body.className = '';
}

const stylesheets = externalStyles(cyber);
for (const href of stylesheets) {
  if (document.querySelector(`link[href="${href}"]`)) continue;
  document.head.append(
    Object.assign(document.createElement('link'), { rel: 'stylesheet', href }),
  );
}

const root = document.getElementById('root')!;
const params = new URLSearchParams(location.search);
const customState = ['gallery', 'slide', 'student'].some((key) =>
  params.has(key),
);
loadApp(cyber).then((app) => {
  if (root.hasChildNodes() && !customState) hydrateRoot(root, app);
  else createRoot(root).render(app);
});
