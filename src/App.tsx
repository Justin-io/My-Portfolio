// Load only the requested page and its styles before hydration.
export async function loadApp(cyber: boolean) {
  if (cyber) {
    const [{ default: CyberSecurity }] = await Promise.all([
      import('./pages/CyberSecurity'),
      import('./styles/cybersecurity.css'),
    ]);
    return <CyberSecurity />;
  }
  const [{ default: Portfolio }] = await Promise.all([
    import('./pages/Portfolio'),
    import('./styles/portfolio.css'),
  ]);
  return <Portfolio />;
}
