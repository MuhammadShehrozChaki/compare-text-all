import { defineConfig } from 'astro/config';

// The canonical site URL is used for canonical links, Open Graph tags,
// structured data, sitemap.xml and robots.txt.
// Priority: SITE_URL env var -> Vercel production domain -> documented placeholder.
// Set SITE_URL (e.g. https://www.yourdomain.com) in your hosting dashboard before launch.
const site =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://your-domain.example');

export default defineConfig({
  site: site.replace(/\/+$/, ''),
  trailingSlash: 'never',
  build: { format: 'directory' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
