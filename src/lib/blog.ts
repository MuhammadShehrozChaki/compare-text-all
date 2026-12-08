import { getCollection } from 'astro:content';

export async function getPosts() {
  const posts = await getCollection('blog');
  return posts.sort((a, b) => b.data.publishedDate.getTime() - a.data.publishedDate.getTime());
}

export function wordCount(markdown: string): number {
  const text = markdown.replace(/<[^>]+>/g, ' ').replace(/[#*_`>\[\]()!-]/g, ' ');
  return text.split(/\s+/).filter(Boolean).length;
}

export function readingTime(markdown: string): number {
  return Math.max(1, Math.round(wordCount(markdown) / 200));
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

function plain(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Pull "### Question" / answer pairs out of the "## Frequently Asked Questions" section. */
export function extractFaq(body: string): { question: string; answer: string }[] {
  const m = body.match(/^##\s+Frequently Asked Questions\s*$([\s\S]*?)(?=^##\s|\s*$(?![\s\S]))/m);
  if (!m) return [];
  const section = m[1];
  const parts = section.split(/^###\s+/m).slice(1);
  return parts
    .map((p) => {
      const [q, ...rest] = p.split('\n');
      return { question: plain(q), answer: plain(rest.join(' ')) };
    })
    .filter((f) => f.question && f.answer);
}
