// Counting helpers for the Alphabet Checker and Counter Checker tools.

const LINE_SPLIT = /\r\n|\r|\n/;

/** Analyse a text: letter case, digits, spaces, words, lines and a per-letter (A-Z) breakdown. */
export function analyze(text) {
  const upperAZ = new Array(26).fill(0);
  const lowerAZ = new Array(26).fill(0);
  let upper = 0, lower = 0, otherLetters = 0, digits = 0, spaces = 0, symbols = 0, chars = 0;
  for (const ch of text) {
    chars++;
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
    chars,
    charsNoSpaces: chars - spaces,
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
