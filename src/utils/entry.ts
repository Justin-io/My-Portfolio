export function resolveEntry({ pathname, search, hash }: URL) {
  const legacy = pathname === '/cyb.htm';
  return {
    cyber: legacy || pathname.replace(/\/+$/, '') === '/cybersecurity',
    redirect: legacy ? `/cybersecurity${search}${hash}` : null,
  };
}
