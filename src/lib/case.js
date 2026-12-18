// Case conversion helpers for the Case Converter tool. Pure functions, no dependencies.

// Words kept in lower case inside a title (unless they are the first or last word).
const SMALL_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'if', 'in', 'nor', 'of', 'on', 'or', 'per', 'the', 'to', 'up', 'via', 'vs',
]);

const LINE_SPLIT = /\r\n|\r|\n/;

/** Upper/lower helpers that can use Turkish rules (i -> İ, I -> ı). */
function makeCase({ turkish = false } = {}) {
  const loc = turkish ? 'tr' : undefined;
  return {
    up: (s) => s.toLocaleUpperCase(loc),
    low: (s) => s.toLocaleLowerCase(loc),
  };
}

const isAllCaps = (w) => w.length > 1 && w === w.toLocaleUpperCase() && w !== w.toLocaleLowerCase();

function capitalizeWord(w, c) {
  const chars = Array.from(w);
  return c.up(chars[0] || '') + c.low(chars.slice(1).join(''));
}

/** Map every run of letters/digits/apostrophes in `text`, keeping the separators untouched. */
function mapWords(text, fn) {
  const re = /[\p{L}\p{N}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu;
  const words = [];
  let m;
  while ((m = re.exec(text)) !== null) words.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  let out = '';
  let last = 0;
  words.forEach((w, i) => {
    out += text.slice(last, w.start) + fn(w.text, i, words.length);
    last = w.end;
  });
  return out + text.slice(last);
}

/**
 * Text cases that rewrite words (Title, Sentence, Capitalize) should not treat a code name as one long word.
 * snake_case, CONSTANT_CASE, kebab-case and longer camelCase names are turned back into plain words first.
 * Only lines made of a single name are touched, so normal prose such as "well-known" is left alone.
 */
export function codeToWords(text) {
  return text
    .split(/(\r\n|\r|\n)/)
    .map((part) => {
      if (/^(\r\n|\r|\n)$/.test(part)) return part;
      const t = part.trim();
      let out = part.replace(/([\p{L}\p{N}])_+(?=[\p{L}\p{N}])/gu, '$1 ');
      if (t && !/\s/.test(t)) {
        if ((t.match(/[\p{L}\p{N}]-+(?=[\p{L}\p{N}])/gu) || []).length >= 2) {
          out = out.replace(/([\p{L}\p{N}])-+(?=[\p{L}\p{N}])/gu, '$1 ');
        }
        if ((t.match(/[\p{Ll}\p{N}](?=\p{Lu})/gu) || []).length >= 2) {
          out = out.replace(/([\p{Ll}\p{N}])(?=\p{Lu})/gu, '$1 ').replace(/(\p{Lu})(?=\p{Lu}\p{Ll})/gu, '$1 ');
        }
      }
      return out;
    })
    .join('');
}

export function toUpper(text, o = {}) {
  return makeCase(o).up(text);
}

export function toLower(text, o = {}) {
  return makeCase(o).low(text);
}

/** Capitalize The First Letter Of Every Word. */
export function capitalizeEach(text, o = {}) {
  const c = makeCase(o);
  return mapWords(codeToWords(text), (w) => (o.keepAcronyms && isAllCaps(w) ? w : capitalizeWord(w, c)));
}

/** Title Case: small words such as "of" and "the" stay lower case, except the first and last word of each line. */
export function toTitle(text, o = {}) {
  const c = makeCase(o);
  return codeToWords(text)
    .split(/(\r\n|\r|\n)/)
    .map((part) =>
      /^(\r\n|\r|\n)$/.test(part)
        ? part
        : mapWords(part, (w, i, n) => {
            if (o.keepAcronyms && isAllCaps(w)) return w;
            const lower = c.low(w);
            if (i !== 0 && i !== n - 1 && SMALL_WORDS.has(lower)) return lower;
            return capitalizeWord(w, c);
          }),
    )
    .join('');
}

/** Sentence case: capital after . ! ? and at the start of each line, everything else small. */
export function toSentence(text, o = {}) {
  text = codeToWords(text);
  const c = makeCase(o);
  let startOfSentence = true;
  let out = '';
  const re = /[\p{L}\p{N}\p{M}]+(?:['’][\p{L}\p{M}]+)*|\r\n|\r|\n|[.!?…。！？؟]+|[^]/gu;
  for (const tok of text.match(re) || []) {
    if (/^(\r\n|\r|\n)$/.test(tok)) {
      out += tok;
      startOfSentence = true;
    } else if (/^[.!?…。！？؟]+$/u.test(tok)) {
      out += tok;
      startOfSentence = true;
    } else if (/^[\p{L}\p{N}\p{M}]/u.test(tok)) {
      if (o.keepAcronyms && isAllCaps(tok)) out += tok;
      else out += startOfSentence ? capitalizeWord(tok, c) : c.low(tok);
      startOfSentence = false;
    } else {
      out += tok;
    }
  }
  return out;
}

/** aLtErNaTiNg: every other letter is a capital, counting letters only. */
export function toAlternating(text, o = {}) {
  const c = makeCase(o);
  let i = 0;
  let out = '';
  for (const ch of text) {
    if (/\p{L}/u.test(ch)) {
      out += i % 2 === 0 ? c.low(ch) : c.up(ch);
      i++;
    } else out += ch;
  }
  return out;
}

/** InVeRsE: capitals become small and small letters become capitals. */
export function toInverse(text, o = {}) {
  const c = makeCase(o);
  let out = '';
  for (const ch of text) {
    const up = c.up(ch);
    const low = c.low(ch);
    if (ch === up && ch !== low) out += low;
    else if (ch === low && ch !== up) out += up;
    else out += ch;
  }
  return out;
}

/** Break a line into words for programming cases: handles spaces, - _ . and camelCase / HTTPServer boundaries. */
export function splitWords(line) {
  const spaced = line
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
    .replace(/(\p{L})['’](\p{L})/gu, '$1$2');
  return spaced.match(/[\p{L}\p{N}\p{M}]+/gu) || [];
}

function perLine(text, fn) {
  return text
    .split(LINE_SPLIT)
    .map((line) => fn(splitWords(line)))
    .join('\n');
}

export const toCamel = (text, o = {}) => {
  const c = makeCase(o);
  return perLine(text, (ws) => ws.map((w, i) => (i === 0 ? c.low(w) : capitalizeWord(w, c))).join(''));
};
export const toPascal = (text, o = {}) => {
  const c = makeCase(o);
  return perLine(text, (ws) => ws.map((w) => capitalizeWord(w, c)).join(''));
};
export const toSnake = (text, o = {}) => {
  const c = makeCase(o);
  return perLine(text, (ws) => ws.map((w) => c.low(w)).join('_'));
};
export const toConstant = (text, o = {}) => {
  const c = makeCase(o);
  return perLine(text, (ws) => ws.map((w) => c.up(w)).join('_'));
};
export const toKebab = (text, o = {}) => {
  const c = makeCase(o);
  return perLine(text, (ws) => ws.map((w) => c.low(w)).join('-'));
};

/** The conversions shown on the page, in display order. */
export const CASES = [
  { id: 'upper', group: 'text', name: 'UPPER CASE', fn: toUpper },
  { id: 'lower', group: 'text', name: 'lower case', fn: toLower },
  { id: 'title', group: 'text', name: 'Title Case', fn: toTitle, note: 'Small words like “of” and “the” stay small' },
  { id: 'sentence', group: 'text', name: 'Sentence case', fn: toSentence },
  { id: 'capitalize', group: 'text', name: 'Capitalize Each Word', fn: capitalizeEach },
  { id: 'alternating', group: 'text', name: 'aLtErNaTiNg cAsE', fn: toAlternating },
  { id: 'inverse', group: 'text', name: 'iNVERSE cASE', fn: toInverse },
  { id: 'camel', group: 'code', name: 'camelCase', fn: toCamel },
  { id: 'pascal', group: 'code', name: 'PascalCase', fn: toPascal },
  { id: 'snake', group: 'code', name: 'snake_case', fn: toSnake },
  { id: 'constant', group: 'code', name: 'CONSTANT_CASE', fn: toConstant },
  { id: 'kebab', group: 'code', name: 'kebab-case', fn: toKebab },
];

const LOSSY = new Set(['alternating', 'inverse']);
const WORDY = new Set(['title', 'sentence', 'capitalize']);

/**
 * The text a case is really applied to. Right after a lossy case (aLtErNaTiNg, iNVERSE) the capitals carry no
 * meaning, so they are dropped. Right after a programming case (camelCase, snake_case ...) the words are
 * split again, so a one-click chain such as CONSTANT_CASE -> Sentence case gives plain words back.
 * `prev` is the case that produced `text` (or null if the user typed or pasted it).
 */
export function prepareSource(target, prev, text, o = {}) {
  if (!prev) return text;
  if (LOSSY.has(prev.id) && !LOSSY.has(target.id)) return makeCase(o).low(text);
  if (prev.group === 'code' && WORDY.has(target.id)) {
    return text
      .split(/(\r\n|\r|\n)/)
      .map((p) => (/^(\r\n|\r|\n)$/.test(p) ? p : splitWords(p).join(' ')))
      .join('');
  }
  return text;
}
