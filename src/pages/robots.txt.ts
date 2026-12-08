import type { APIRoute } from 'astro';
import { SITE_CONFIGURED, absUrl } from '../config';

// Configured: allow everything and point to the sitemap.
// Not configured (temporary Vercel URL / preview): pages carry noindex, so crawling stays allowed
// (a Disallow would stop crawlers from ever seeing the noindex) and no sitemap is advertised.
export const GET: APIRoute = () => {
  const body = SITE_CONFIGURED
    ? `User-agent: *\nAllow: /\n\nSitemap: ${absUrl('/sitemap.xml')}\n`
    : `# SITE_URL is not configured, so pages are marked noindex.\nUser-agent: *\nAllow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
