import type { APIRoute } from 'astro';
import { getPosts } from '../lib/blog';
import { SITE_CONFIGURED, SITE_NAME, absUrl } from '../config';

// /llms.txt (llmstxt.org): a short Markdown map of the site for AI assistants such as ChatGPT, Claude and Perplexity.
export const GET: APIRoute = async () => {
  if (!SITE_CONFIGURED) {
    return new Response(`# ${SITE_NAME}\n\n> SITE_URL is not configured.\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  const posts = await getPosts();
  const link = (title: string, path: string, desc: string) => `- [${title}](${absUrl(path)}): ${desc}`;
  const body = [
    `# ${SITE_NAME}`,
    '',
    '> Free online tools to compare two texts or code snippets and see what was added, removed or changed, plus a letter case checker, a case converter and a character counter. Everything runs in the browser.',
    '',
    `${SITE_NAME} (gotextdiff.com) needs no sign-up. The text you paste is processed in your browser and is not uploaded to a server.`,
    '',
    '## Tools',
    '',
    link('Text Compare', '/', 'Compare two texts side by side and highlight added, removed and changed words, characters or lines. Options to ignore whitespace, capitalization and blank lines.'),
    link('Code Compare', '/code-compare', 'Compare two versions of code (JavaScript, Python, JSON, HTML, CSS, SQL and more) with line numbers and changed lines highlighted.'),
    link('Alphabet Case Checker', '/alphabet-checker', 'Count capital (uppercase) and small (lowercase) letters in any text, with a letter-by-letter breakdown.'),
    link('Character Counter', '/counter-checker', 'Count characters with and without spaces, or count how many times a number or character appears.'),
    link('Word Counter', '/word-counter', 'Count words, characters, sentences and paragraphs, see reading and speaking time and the most repeated words, and check X, SMS and meta description length limits.'),
    link('Case Converter', '/case-converter', 'Click a case to convert the text in the box to upper case, lower case, title case, sentence case, camelCase, snake_case and more, with copy, download and undo.'),
    '',
    '## Guides',
    '',
    ...posts.map((p) => link(p.data.title, `/blog/${p.id}`, p.data.description)),
    '',
    '## About',
    '',
    link('About', '/about', `What ${SITE_NAME} is and how its tools work.`),
    link('Contact', '/contact', 'Send questions, feedback or bug reports.'),
    link('Privacy Policy', '/privacy-policy', 'How text and data are handled: comparisons run locally in the browser.'),
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
