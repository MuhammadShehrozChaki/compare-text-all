import test from 'node:test';
import assert from 'node:assert/strict';
import { countWords, countSentences, countParagraphs, topWords, formatDuration, wordStats } from '../src/lib/words.js';

test('countWords matches how word processors count', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   \n\t '), 0);
  assert.equal(countWords('Hello world'), 2);
  assert.equal(countWords('  Hello   world \n again  '), 3);
  assert.equal(countWords("don't stop state-of-the-art"), 3);
  assert.equal(countWords('- - -'), 0);
  assert.equal(countWords('3.14 and 42'), 3);
});

test('countWords handles Urdu and Chinese', () => {
  assert.equal(countWords('یہ ایک جملہ ہے'), 4);
  assert.equal(countWords('我喜欢你'), 3);
});

test('countSentences', () => {
  assert.equal(countSentences(''), 0);
  assert.equal(countSentences('Hello world'), 1);
  assert.equal(countSentences('Hello world. How are you? Fine!'), 3);
  assert.equal(countSentences('Pi is 3.14 today. Yes.'), 2);
  assert.equal(countSentences('Wait... what?!'), 2);
  assert.equal(countSentences('One\nTwo\nThree'), 3);
  assert.equal(countSentences('今天很好。你好吗？'), 2);
});

test('countParagraphs counts non-empty lines', () => {
  assert.equal(countParagraphs(''), 0);
  assert.equal(countParagraphs('one'), 1);
  assert.equal(countParagraphs('one\n\n\ntwo\r\nthree\n'), 3);
});

test('topWords skips common words and single uses', () => {
  const t = 'The cat sat. The cat ran. A dog sat. The cat slept.';
  assert.deepEqual(topWords(t).map((x) => x.word), ['cat', 'sat']);
  assert.equal(topWords(t)[0].count, 3);
  assert.equal(topWords('the the the', { ignoreCommon: false })[0].word, 'the');
  assert.deepEqual(topWords('the the the'), []);
  assert.deepEqual(topWords(''), []);
});

test('topWords density is a share of all words', () => {
  const r = topWords('apple apple banana cherry');
  assert.equal(r[0].percent, 50);
});

test('formatDuration', () => {
  assert.equal(formatDuration(0), '0 sec');
  assert.equal(formatDuration(0.5), '30 sec');
  assert.equal(formatDuration(1), '1 min');
  assert.equal(formatDuration(2.1667), '2 min 10 sec');
});

test('wordStats on an empty and a normal text', () => {
  const e = wordStats('');
  assert.equal(e.words, 0);
  assert.equal(e.sentences, 0);
  assert.equal(e.longest, '');
  assert.equal(e.avgWordLength, 0);
  const s = wordStats('Cats chase mice. Cats nap.');
  assert.equal(s.words, 5);
  assert.equal(s.sentences, 2);
  assert.equal(s.unique, 4);
  assert.equal(s.longest, 'chase');
  assert.equal(s.avgWordLength, 4);
  assert.equal(s.chars, 26);
  assert.equal(s.charsNoSpaces, 22);
});

test('reading time of 238 words is one minute and speaking 150 words is one minute', () => {
  assert.equal(wordStats('word '.repeat(238)).reading, '1 min');
  assert.equal(wordStats('word '.repeat(150)).speaking, '1 min');
});
