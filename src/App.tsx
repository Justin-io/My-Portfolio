import { lazy, Suspense } from 'react';

// Each portfolio has its own document styles. Load only the requested page.
const Portfolio = lazy(() => import('./pages/Portfolio'));
const CyberSecurity = lazy(() => import('./pages/CyberSecurity'));

export default function App({ cyber }: { cyber: boolean }) {
  return (
    <Suspense fallback={null}>
      {cyber ? <CyberSecurity /> : <Portfolio />}
    </Suspense>
  );
}
