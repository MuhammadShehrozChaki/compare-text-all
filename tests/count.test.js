import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, countOccurrences, countChars } from '../src/lib/count.js';

test('analyze counts capital and small letters', () => {
  const a = analyze('Hello World 123!');
  assert.equal(a.upper, 2);
  assert.equal(a.lower, 8);
  assert.equal(a.letters, 10);
  assert.equal(a.digits, 3);
  assert.equal(a.spaces, 2);
  assert.equal(a.symbols, 1);
  assert.equal(a.chars, 16);
  assert.equal(a.charsNoSpaces, 14);
  assert.equal(a.words, 3);
  assert.equal(a.style, 'mixed');
  assert.equal(a.upperAZ[7], 1); // H
  assert.equal(a.lowerAZ[11], 3); // l
});
test('analyze styles, lines and empty input', () => {
  assert.equal(analyze('ABC').style, 'upper');
  assert.equal(analyze('abc 12').style, 'lower');
  assert.equal(analyze('123').style, 'none');
  assert.equal(analyze('').chars, 0);
  assert.equal(analyze('').lines, 0);
  assert.equal(analyze('a\nb\n').lines, 2);
  assert.equal(analyze('  ').words, 0);
});
test('analyze handles unicode and emoji', () => {
  const a = analyze('Éa😀');
  assert.equal(a.upper, 1);
  assert.equal(a.lower, 1);
  assert.equal(a.chars, 3);
  assert.equal(a.upperAZ.reduce((x, y) => x + y), 0);
});
test('countOccurrences', () => {
  assert.equal(countOccurrences('banana', 'a'), 3);
  assert.equal(countOccurrences('banana', 'ana'), 1);
  assert.equal(countOccurrences('Apple apple', 'a'), 2);
  assert.equal(countOccurrences('Apple apple', 'A', true), 1);
  assert.equal(countOccurrences('1 22 333', '3'), 3);
  assert.equal(countOccurrences('abc', ''), 0);
});

test('countChars counts what a person sees: emoji, flags and accents count once', () => {
  assert.equal(countChars('abc'), 3);
  assert.equal(countChars('🚀'), 1);
  assert.equal(countChars('👨‍👩‍👧'), 1);
  assert.equal(countChars('🇵🇰'), 1);
  assert.equal(countChars('é'), 1);
  assert.equal(countChars('a b', true), 2);
  assert.equal(analyze('Launch 🚀 day').chars, 12);
  assert.equal(analyze('Launch 🚀 day').charsNoSpaces, 10);
});

test('countChars ASCII fast path matches the grapheme segmenter', () => {
  const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const slow = (t, skip) => [...seg.segment(t)].filter(({ segment }) => !(skip && /^\s+$/u.test(segment))).length;
  const samples = ['', 'a\r\nb', 'a\n\r b', '\r\n\r\n', 'tab\there  two  spaces', 'line one\r\nline two\nline three\r', 'x'.repeat(5000)];
  let rnd = 7;
  let mixed = '';
  for (let i = 0; i < 3000; i++) { rnd = (rnd * 1103515245 + 12345) % 2147483648; mixed += String.fromCharCode(rnd % 128); }
  samples.push(mixed);
  for (const t of samples) {
    assert.equal(countChars(t), slow(t, false), JSON.stringify(t.slice(0, 20)));
    assert.equal(countChars(t, true), slow(t, true), JSON.stringify(t.slice(0, 20)));
  }
});
