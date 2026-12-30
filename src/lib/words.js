// Word counting helpers for the Word Counter tool. Pure functions, no dependencies.
import { countChars } from './count.js';

export const READING_WPM = 238; // typical silent reading speed for adult non-fiction
export const SPEAKING_WPM = 150; // typical speaking pace

const STOP_WORDS = new Set(
  ('a about after all also am an and any are as at be because been but by can could did do does for from had has have he her him his how i if in into is it its just me my no not of on one or our out she so some than that the their them then there these they this to up us was we were what when which who will with would you your').split(' '),
);

const WORD_SEGMENTER = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'word' }) : null;
const NO_SPACE_SCRIPTS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

/** Words the way word processors count them: runs of text between spaces. Chinese, Japanese and Thai are split by the browser's word rules. */
export function countWords(text) {
  let n = 0;
  for (const token of text.split(/\s+/)) {
    if (!/[\p{L}\p{N}]/u.test(token)) continue;
    if (WORD_SEGMENTER && NO_SPACE_SCRIPTS.test(token)) {
      for (const s of WORD_SEGMENTER.segment(token)) if (s.isWordLike) n++;
    } else n++;
  }
  return n;
}

/** Sentences end at . ! ? … followed by a space or the end, or at 。！？, or at a line break. This is an estimate: "e.g." or "Dr." count as an end. */
export function countSentences(text) {
  return text
    .split(/(?:[.!?…؟]+(?=\s|$)|[。！？]+)|\n+/u)
    .filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
}

/** Every non-empty line is a paragraph, like pressing Enter in a word processor. */
export function countParagraphs(text) {
  return text.split(/\r\n|\r|\n/).filter((l) => l.trim() !== '').length;
}

function wordList(text) {
  return text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [];
}

/** Most repeated words. Common English words are skipped by default. Only words used at least twice are listed. */
export function topWords(text, { ignoreCommon = true, limit = 10 } = {}) {
  const all = wordList(text);
  const total = countWords(text);
  const counts = new Map();
  for (const w of all) {
    if (ignoreCommon && (STOP_WORDS.has(w) || Array.from(w).length < 3)) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count, percent: total ? Math.round((count / total) * 1000) / 10 : 0 }));
}

/** "45 sec", "3 min", "2 min 10 sec". Under half a second of text shows "0 sec". */
export function formatDuration(minutes) {
  const secs = Math.round(minutes * 60);
  if (secs < 60) return `${secs} sec`;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return s === 0 ? `${m} min` : `${m} min ${s} sec`;
}

export function wordStats(text, options = {}) {
  const words = countWords(text);
  const list = wordList(text);
  const letters = list.reduce((n, w) => n + Array.from(w.replace(/[^\p{L}\p{N}]/gu, '')).length, 0);
  let longest = '';
  for (const w of list) if (Array.from(w).length > Array.from(longest).length) longest = w;
  return {
    words,
    chars: countChars(text),
    charsNoSpaces: countChars(text, true),
    sentences: countSentences(text),
    paragraphs: countParagraphs(text),
    unique: new Set(list).size,
    avgWordLength: list.length ? Math.round((letters / list.length) * 10) / 10 : 0,
    longest,
    reading: formatDuration(words / READING_WPM),
    speaking: formatDuration(words / SPEAKING_WPM),
    top: topWords(text, options),
  };
}

/** Common length limits. `guide` ones are advice, not hard rules. */
export const LIMITS = [
  { id: 'x', name: 'X (Twitter) post', max: 280, guide: false },
  { id: 'sms', name: 'Single SMS (standard letters)', max: 160, guide: false },
  { id: 'insta', name: 'Instagram caption', max: 2200, guide: false },
  { id: 'meta', name: 'Meta description (guide)', max: 160, guide: true },
  { id: 'title', name: 'Page title (guide)', max: 60, guide: true },
];
