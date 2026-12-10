// Counting helpers for the Alphabet Checker and Counter Checker tools.

const LINE_SPLIT = /\r\n|\r|\n/;

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

/** Characters as a person sees them: an emoji, a flag or a letter with accents counts once. */
export function countChars(text, skipSpaces = false) {
  // Plain ASCII: every character is one grapheme except CRLF, which is one. Far faster than the segmenter on long texts.
  if (/^[\x00-\x7F]*$/.test(text)) {
    if (skipSpaces) return text.replace(/\s+/g, '').length;
    return text.length - (text.match(/\r\n/g) || []).length;
  }
  let n = 0;
  if (segmenter) {
    for (const { segment } of segmenter.segment(text)) {
      if (skipSpaces && /^\s+$/u.test(segment)) continue;
      n++;
    }
  } else {
    for (const ch of text) {
      if (skipSpaces && /\s/u.test(ch)) continue;
      n++;
    }
  }
  return n;
}

/** Analyse a text: letter case, digits, spaces, words, lines and a per-letter (A-Z) breakdown. */
export function analyze(text) {
  const upperAZ = new Array(26).fill(0);
  const lowerAZ = new Array(26).fill(0);
  let upper = 0, lower = 0, otherLetters = 0, digits = 0, spaces = 0, symbols = 0;
  for (const ch of text) {
    if (/\p{Lu}/u.test(ch)) {
      upper++;
      const c = ch.charCodeAt(0);
      if (c >= 65 && c <= 90) upperAZ[c - 65]++;
    } else if (/\p{Ll}/u.test(ch)) {
      lower++;
      const c = ch.charCodeAt(0);
      if (c >= 97 && c <= 122) lowerAZ[c - 97]++;
    } else if (/\p{L}/u.test(ch)) otherLetters++;
    else if (/\p{N}/u.test(ch)) digits++;
    else if (/\s/u.test(ch)) spaces++;
    else symbols++;
  }
  const trimmed = text.trim();
  let lines = 0;
  if (text !== '') {
    const parts = text.split(LINE_SPLIT);
    lines = parts.length > 1 && parts[parts.length - 1] === '' ? parts.length - 1 : parts.length;
  }
  const letters = upper + lower + otherLetters;
  let style = 'none';
  if (upper + lower > 0) style = lower === 0 ? 'upper' : upper === 0 ? 'lower' : 'mixed';
  return {
    chars: countChars(text),
    charsNoSpaces: countChars(text, true),
    words: trimmed ? trimmed.split(/\s+/).length : 0,
    lines,
    letters,
    upper,
    lower,
    otherLetters,
    digits,
    spaces,
    symbols,
    upperAZ,
    lowerAZ,
    style,
  };
}

/** Count non-overlapping occurrences of `needle` in `text`. */
export function countOccurrences(text, needle, matchCase = false) {
  if (!needle) return 0;
  const h = matchCase ? text : text.toLowerCase();
  const n = matchCase ? needle : needle.toLowerCase();
  let count = 0;
  let i = 0;
  while ((i = h.indexOf(n, i)) !== -1) {
    count++;
    i += n.length;
  }
  return count;
}
