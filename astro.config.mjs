import { defineConfig } from 'astro/config';

// The production domain comes ONLY from the SITE_URL environment variable
// (e.g. https://www.yourdomain.com). It is used for canonical links, Open Graph URLs,
// structured data, sitemap.xml and robots.txt.
//
// If SITE_URL is missing, invalid, points at a *.vercel.app / localhost address, or the build is a
// Vercel Preview deployment, the site is treated as "not configured": no canonical URLs or
// sitemap entries are generated and every page is marked noindex, so a temporary URL can never
// compete with (or be mistaken for) the real production domain.
function resolveSite() {
  const raw = (process.env.SITE_URL || '').trim();
  if (!raw) return undefined;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return undefined;
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    const temporary = host === 'localhost' || host.endsWith('.localhost') || host === '127.0.0.1' || host.endsWith('.vercel.app');
    if (u.protocol !== 'https:' || temporary) return undefined;
    return u.origin;
  } catch {
    return undefined;
  }
}

const site = resolveSite();
if (!site) {
  console.warn('[seo] SITE_URL is not set to a valid production domain: building with noindex, no canonical URLs and an empty sitemap.');
}

export default defineConfig({
  ...(site ? { site } : {}),
  trailingSlash: 'never',
  build: { format: 'directory' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
