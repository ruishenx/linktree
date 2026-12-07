export function bookHref(path, base = import.meta.env.BASE_URL) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return path;
  return base.replace(/\/$/, '') + path;
}

export function bookRoute(pathname) {
  const prefix = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (pathname === prefix) return '/';
  return pathname.startsWith(prefix + '/') ? pathname.slice(prefix.length) : pathname;
}
