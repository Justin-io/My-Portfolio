import { hydrateRoot } from 'react-dom/client';
import { Archive, BlogNavigation } from './Archive';
import './blog.css';
import 'katex/dist/katex.min.css';
import './reader.css';
import './print.css';

const nav = document.getElementById('blog-navigation')!;
hydrateRoot(nav, <BlogNavigation path={nav.dataset.path!} />);
const archive = document.getElementById('archive');
if (archive)
  hydrateRoot(
    archive,
    <Archive
      listing={JSON.parse(document.getElementById('catalog')!.textContent!)}
    />,
  );
const progress = document.querySelector('progress');
if (progress) {
  const update = () => {
    progress.value =
      scrollY /
      Math.max(1, document.documentElement.scrollHeight - innerHeight);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(
    (button) =>
      (button.onclick = async () => {
        const text = document.getElementById(button.dataset.copy!)!.innerText;
        try {
          await navigator.clipboard.writeText(text);
          button.textContent = 'Copied';
        } catch {
          button.textContent = 'Select the citation to copy it';
        }
      }),
  );
}
