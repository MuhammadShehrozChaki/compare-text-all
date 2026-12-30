import type { APIRoute } from 'astro';
import { getPosts } from '../lib/blog';
import { SITE_CONFIGURED, absUrl } from '../config';

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const staticPages = ['/', '/code-compare', '/alphabet-checker', '/counter-checker', '/word-counter', '/case-converter', '/blog', '/about', '/contact', '/privacy-policy', '/terms-of-use'];
  const urls: { loc: string; lastmod?: string }[] = !SITE_CONFIGURED ? [] : [
    ...staticPages.map((p) => ({ loc: absUrl(p) })),
    ...posts.map((p) => ({
      loc: absUrl(`/blog/${p.id}`),
      lastmod: (p.data.updatedDate ?? p.data.publishedDate).toISOString().slice(0, 10),
    })),
  ];
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n') +
    `\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
