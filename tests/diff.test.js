import test from 'node:test';
import assert from 'node:assert/strict';
import { diffSequence, compareTexts, splitLines, tokenizeWords, countWords, toUnifiedText, inlineDiff } from '../src/lib/diff.js';
import { formatJson } from '../src/lib/format.js';

function lcsLen(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}

test('diffSequence is a valid, minimal edit script (fuzz)', () => {
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let t = 0; t < 600; t++) {
    const alpha = 1 + Math.floor(rnd() * 5);
    const a = Array.from({ length: Math.floor(rnd() * 25) }, () => Math.floor(rnd() * alpha));
    const b = Array.from({ length: Math.floor(rnd() * 25) }, () => Math.floor(rnd() * alpha));
    const ops = diffSequence(a, b);
    const ra = [];
    const rb = [];
    let eq = 0;
    for (const op of ops) {
      if (op.type === 'equal') {
        assert.equal(a[op.a], b[op.b]);
        ra.push(a[op.a]);
        rb.push(b[op.b]);
        eq++;
      } else if (op.type === 'del') ra.push(a[op.a]);
      else rb.push(b[op.b]);
    }
    assert.deepEqual(ra, a, 'left side reconstructs');
    assert.deepEqual(rb, b, 'right side reconstructs');
    assert.equal(eq, lcsLen(a, b), 'equal count equals LCS length');
  }
});

test('large unrelated inputs fall back safely', () => {
  const a = Array.from({ length: 4000 }, (_, i) => 'a' + i);
  const b = Array.from({ length: 4000 }, (_, i) => 'b' + i);
  const ops = diffSequence(a, b);
  assert.equal(ops.filter((o) => o.type === 'del').length, 4000);
  assert.equal(ops.filter((o) => o.type === 'add').length, 4000);
});

test('splitLines / countWords / tokenizeWords', () => {
  assert.deepEqual(splitLines(''), []);
  assert.deepEqual(splitLines('a\nb\n'), ['a', 'b']);
  assert.deepEqual(splitLines('a\r\nb'), ['a', 'b']);
  assert.deepEqual(splitLines('\n'), ['']);
  assert.equal(countWords('  hello   world \n again '), 3);
  assert.deepEqual(tokenizeWords("don't stop, well-known!"), ["don't", ' ', 'stop', ',', ' ', 'well-known', '!']);
});

test('identical texts', () => {
  const r = compareTexts('a\nb', 'a\nb');
  assert.equal(r.identical, true);
  assert.equal(r.exactlyEqual, true);
  assert.equal(r.stats.changedLines, 0);
  assert.equal(r.stats.unchangedLines, 2);
});

test('word replacement is highlighted and counted', () => {
  const r = compareTexts('The website is simple and fast.', 'The website is clean and fast.');
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].type, 'change');
  assert.deepEqual(r.rows[0].left.segs.filter((s) => s.type === 'del').map((s) => s.text), ['simple']);
  assert.deepEqual(r.rows[0].right.segs.filter((s) => s.type === 'add').map((s) => s.text), ['clean']);
  assert.equal(r.stats.addedWords, 1);
  assert.equal(r.stats.removedWords, 1);
  assert.equal(r.stats.changedLines, 1);
});

test('added and removed lines', () => {
  const r = compareTexts('one\ntwo\nthree', 'one\nthree\nfour five');
  assert.deepEqual(r.rows.map((x) => x.type), ['equal', 'del', 'equal', 'add']);
  assert.equal(r.stats.addedWords, 2);
  assert.equal(r.stats.removedWords, 1);
  assert.equal(r.stats.changedLines, 2);
});

test('character level', () => {
  const r = compareTexts('colour', 'color', { level: 'char' });
  const row = r.rows[0];
  assert.equal(row.type, 'change');
  assert.deepEqual(row.left.segs.filter((s) => s.type === 'del').map((s) => s.text), ['u']);
  assert.equal(row.right.segs.filter((s) => s.type === 'add').length, 0);
});

test('line level has no inline segments', () => {
  const r = compareTexts('a b c', 'a x c', { level: 'line' });
  assert.equal(r.rows[0].type, 'change');
  assert.equal(r.rows[0].left.segs, undefined);
  assert.equal(r.stats.addedWords, 1);
});

test('ignore options', () => {
  assert.equal(compareTexts('Hello World', 'hello world').identical, false);
  const ci = compareTexts('Hello World', 'hello world', { ignoreCase: true });
  assert.equal(ci.identical, true);
  assert.equal(ci.exactlyEqual, false);
  assert.equal(compareTexts('a  b', 'a b').identical, false);
  assert.equal(compareTexts('a  b\n  c ', 'a b\nc', { ignoreWhitespace: true }).identical, true);
  assert.equal(compareTexts('a\n\n\nb', 'a\nb').identical, false);
  const ib = compareTexts('a\n\n\nb', 'a\nb', { ignoreBlankLines: true });
  assert.equal(ib.identical, true);
  assert.deepEqual(ib.rows[1].left.n, 4, 'original line numbers are preserved');
});

test('modified lines are paired by similarity inside a block', () => {
  const r = compareTexts(
    'keep\nremoved entirely different\nthe quick brown fox jumps\nend',
    'keep\nthe quick brown cat jumps\nend',
  );
  assert.deepEqual(r.rows.map((x) => x.type), ['equal', 'del', 'change', 'equal']);
});

test('unified export', () => {
  const r = compareTexts('a\nb', 'a\nc');
  const txt = toUnifiedText(r, { title: 'T' });
  assert.match(txt, /\n {2}a\n- b\n\+ c\n$/);
  assert.match(toUnifiedText(compareTexts('x', 'x')), /The texts are identical\./);
});

test('unicode and emoji safe in char mode', () => {
  const r = inlineDiff('a😀b', 'a😎b', 'char');
  assert.deepEqual(r.left.filter((s) => s.type === 'del').map((s) => s.text), ['😀']);
});

test('JSON formatting', () => {
  assert.equal(formatJson('{"b":1,"a":{"d":1,"c":2}}', { sort: true }), '{\n  "a": {\n    "c": 2,\n    "d": 1\n  },\n  "b": 1\n}');
  assert.throws(() => formatJson('{bad'));
});

test('performance: 5000 lines with scattered edits', () => {
  const base = Array.from({ length: 5000 }, (_, i) => `line number ${i} has some words`);
  const mod = base.map((l, i) => (i % 50 === 0 ? l + ' changed' : l));
  const t = Date.now();
  const r = compareTexts(base.join('\n'), mod.join('\n'));
  assert.equal(r.stats.modifiedLines, 100);
  assert.ok(Date.now() - t < 2000);
});
