import type { APIRoute } from 'astro';
import { SITE_CONFIGURED, absUrl } from '../config';

// AI search and assistant crawlers, named so it is explicit that the site wants to appear in AI answers
// (ChatGPT, Claude, Perplexity, Gemini, Apple Intelligence, Copilot). `User-agent: *` already allows them.
const AI_CRAWLERS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Bingbot',
];

// Configured: allow everything and point to the sitemap.
// Not configured (temporary Vercel URL / preview): pages carry noindex, so crawling stays allowed
// (a Disallow would stop crawlers from ever seeing the noindex) and no sitemap is advertised.
export const GET: APIRoute = () => {
  const body = SITE_CONFIGURED
    ? [
        'User-agent: *',
        // Content Signals (contentsignals.org): the site may appear in search and in AI answers.
        'Content-Signal: search=yes, ai-input=yes',
        'Allow: /',
        '',
        ...AI_CRAWLERS.flatMap((ua) => [`User-agent: ${ua}`, 'Allow: /', '']),
        `Sitemap: ${absUrl('/sitemap.xml')}`,
        '',
      ].join('\n')
    : `# SITE_URL is not configured, so pages are marked noindex.\nUser-agent: *\nAllow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
