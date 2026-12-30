// Central site configuration. Edit values here.

export const SITE_NAME = 'GoTextDiff';

// Public contact address. Set PUBLIC_CONTACT_EMAIL at build time (e.g. hello@yourdomain.com).
// While empty, no email address is shown and the legal pages point to the contact page only.
export const CONTACT_EMAIL: string = String(import.meta.env.PUBLIC_CONTACT_EMAIL || '').trim();

// Where contact form messages are delivered. The form posts to FormSubmit (formsubmit.co), which
// forwards each message to this address. The first message triggers a one-time activation email.
// That email also gives a random form ID; set it here (or in PUBLIC_CONTACT_FORM_TO) instead of the
// address so the address is not visible in the page source.
export const CONTACT_FORM_TO: string = String(import.meta.env.PUBLIC_CONTACT_FORM_TO || 'muhammadshehrozchaki@gmail.com').trim();

// Google AdSense (optional, disabled by default). To enable later, set the environment
// variable PUBLIC_ADSENSE_CLIENT (e.g. ca-pub-1234567890123456) at build time.
// While empty, no ad script is loaded and no ad containers are rendered.
export const ADSENSE_CLIENT: string = import.meta.env.PUBLIC_ADSENSE_CLIENT || '';

// Google Analytics 4 Measurement ID (public by design; it is visible in the page source of any site that uses GA4).
// The tag loads only on the configured production domain, never on localhost or preview URLs.
export const GA_ID: string = String(import.meta.env.PUBLIC_GA_ID || 'G-58XFSVG5P7').trim();

// Production origin from astro.config.mjs (SITE_URL env var). Empty when no valid domain is configured.
export const SITE_URL: string = String(import.meta.env.SITE || '').replace(/\/+$/, '');
export const SITE_CONFIGURED: boolean = SITE_URL !== '';

export const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Text Compare', href: '/#tool' },
  { label: 'Code Compare', href: '/code-compare' },
  { label: 'Alphabet Checker', href: '/alphabet-checker' },
  { label: 'Counter Checker', href: '/counter-checker' },
  { label: 'Word Counter', href: '/word-counter' },
  { label: 'Case Converter', href: '/case-converter' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
];

/** Absolute URL for a site path. Root keeps its slash, other paths have none. */
export function absUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const p = path === '/' ? '/' : path.replace(/\/+$/, '');
  const rel = p.startsWith('/') ? p : '/' + p;
  return SITE_URL ? SITE_URL + rel : rel;
}
