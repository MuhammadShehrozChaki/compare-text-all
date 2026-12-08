// Central site configuration. Edit values here.

export const SITE_NAME = 'Compare Text';

// PLACEHOLDER: replace with your real contact address before launch.
export const CONTACT_EMAIL = 'contact@your-domain.example';

// Google AdSense (optional, disabled by default). To enable later, set the environment
// variable PUBLIC_ADSENSE_CLIENT (e.g. ca-pub-1234567890123456) at build time.
// While empty, no ad script is loaded and no ad containers are rendered.
export const ADSENSE_CLIENT: string = import.meta.env.PUBLIC_ADSENSE_CLIENT || '';

export const SITE_URL: string = (import.meta.env.SITE || 'https://your-domain.example').replace(/\/+$/, '');

export const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Text Compare', href: '/#tool' },
  { label: 'Code Compare', href: '/code-compare' },
  { label: 'Alphabet Checker', href: '/alphabet-checker' },
  { label: 'Counter Checker', href: '/counter-checker' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
];

/** Absolute URL for a site path. Root keeps its slash, other paths have none. */
export function absUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const p = path === '/' ? '/' : path.replace(/\/+$/, '');
  return SITE_URL + (p.startsWith('/') ? p : '/' + p);
}
