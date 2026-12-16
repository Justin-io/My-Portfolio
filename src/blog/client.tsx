import { hydrateRoot } from 'react-dom/client';
import { Archive, BlogNavigation } from './Archive';
import './blog.css';

hydrateRoot(document.getElementById('blog-navigation')!, <BlogNavigation />);
const archive = document.getElementById('archive');
if (archive) hydrateRoot(archive, <Archive />);
