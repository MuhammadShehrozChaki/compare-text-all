// Diff engine for Compare Text. Pure JavaScript, no dependencies, runs in the browser and Node.
// Algorithm: Myers O(ND) shortest edit script, with common prefix/suffix trimming.

const MAX_EDIT_DISTANCE = 3000; // above this we fall back to "replace everything" for the region

/**
 * Diff two sequences.
 * @param {any[]} a
 * @param {any[]} b
 * @param {(x:any,y:any)=>boolean} [eq] custom equality (defaults to ===)
 * @returns {{type:'equal'|'del'|'add', a?:number, b?:number}[]}
 */
export function diffSequence(a, b, eq) {
  const same = eq || ((x, y) => x === y);
  const n = a.length;
  const m = b.length;
  let start = 0;
  while (start < n && start < m && same(a[start], b[start])) start++;
  let endA = n;
  let endB = m;
  while (endA > start && endB > start && same(a[endA - 1], b[endB - 1])) {
    endA--;
    endB--;
  }
  const ops = [];
  for (let i = 0; i < start; i++) ops.push({ type: 'equal', a: i, b: i });
  const mid = myers(a, b, start, endA, start, endB, same);
  for (const op of mid) ops.push(op);
  for (let k = 0; k < n - endA; k++) ops.push({ type: 'equal', a: endA + k, b: endB + k });
  return ops;
}

function myers(a, b, aStart, aEnd, bStart, bEnd, same) {
  const n = aEnd - aStart;
  const m = bEnd - bStart;
  if (n === 0 && m === 0) return [];
  if (n === 0) return range(bStart, bEnd).map((j) => ({ type: 'add', b: j }));
  if (m === 0) return range(aStart, aEnd).map((i) => ({ type: 'del', a: i }));

  const max = Math.min(n + m, MAX_EDIT_DISTANCE);
  const off = max + 1;
  const v = new Int32Array(2 * max + 3);
  const trace = [];
  let found = -1;

  outer: for (let d = 0; d <= max; d++) {
    for (let k = -d; k <= d; k += 2) {
      let x;
      if (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) x = v[off + k + 1];
      else x = v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && same(a[aStart + x], b[bStart + y])) {
        x++;
        y++;
      }
      v[off + k] = x;
      if (x >= n && y >= m) {
        trace.push(v.slice(off - d, off + d + 1));
        found = d;
        break outer;
      }
    }
    trace.push(v.slice(off - d, off + d + 1));
  }

  if (found < 0) {
    // Too different to compute a minimal diff cheaply: treat the region as fully replaced.
    return [
      ...range(aStart, aEnd).map((i) => ({ type: 'del', a: i })),
      ...range(bStart, bEnd).map((j) => ({ type: 'add', b: j })),
    ];
  }

  const out = [];
  let x = n;
  let y = m;
  for (let d = found; d > 0; d--) {
    const pv = trace[d - 1];
    const get = (kk) => pv[kk + (d - 1)];
    const k = x - y;
    let prevK;
    if (k === -d || (k !== d && get(k - 1) < get(k + 1))) prevK = k + 1;
    else prevK = k - 1;
    const prevX = get(prevK);
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      out.push({ type: 'equal', a: aStart + x - 1, b: bStart + y - 1 });
      x--;
      y--;
    }
    if (x === prevX) out.push({ type: 'add', b: bStart + prevY });
    else out.push({ type: 'del', a: aStart + prevX });
    x = prevX;
    y = prevY;
  }
  while (x > 0 && y > 0) {
    out.push({ type: 'equal', a: aStart + x - 1, b: bStart + y - 1 });
    x--;
    y--;
  }
  return out.reverse();
}

function range(from, to) {
  const r = [];
  for (let i = from; i < to; i++) r.push(i);
  return r;
}

/* ---------- Tokenising ---------- */

const TOKEN_RE = /\s+|[\p{L}\p{N}_]+(?:['’\-][\p{L}\p{N}_]+)*|[^\s]/gu;
const WORD_CHAR_RE = /[\p{L}\p{N}]/u;

export function tokenizeWords(text) {
  return text.match(TOKEN_RE) || [];
}

export function isWordToken(tok) {
  return WORD_CHAR_RE.test(tok);
}

/** Number of words in a text (whitespace separated). */
export function countWords(text) {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/** Split into lines. A single trailing newline does not create an extra empty line. */
export function splitLines(text) {
  if (text === '') return [];
  const lines = text.split(/\r\n|\r|\n/);
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

/* ---------- Normalisation ---------- */

function normalizeLine(text, opts) {
  let s = text;
  if (opts.ignoreWhitespace) s = s.replace(/\s+/g, ' ').trim();
  if (opts.ignoreCase) s = s.toLowerCase();
  return s;
}

function tokenKey(tok, opts) {
  let s = tok;
  if (opts.ignoreWhitespace && /^\s+$/.test(s)) s = ' ';
  if (opts.ignoreCase) s = s.toLowerCase();
  return s;
}

/* ---------- Inline (word / character) diff ---------- */

function pushSeg(list, type, text) {
  const last = list[list.length - 1];
  if (last && last.type === type) last.text += text;
  else list.push({ type, text });
}

/**
 * Diff two strings at word or character level.
 * Returns segments for the left and right side plus word counts.
 */
export function inlineDiff(a, b, mode, opts = {}) {
  const ta = mode === 'char' ? Array.from(a) : tokenizeWords(a);
  const tb = mode === 'char' ? Array.from(b) : tokenizeWords(b);
  const ka = ta.map((t) => tokenKey(t, opts));
  const kb = tb.map((t) => tokenKey(t, opts));
  const ops = diffSequence(ka, kb);
  const left = [];
  const right = [];
  let addedWords = 0;
  let removedWords = 0;
  for (const op of ops) {
    if (op.type === 'equal') {
      pushSeg(left, 'equal', ta[op.a]);
      pushSeg(right, 'equal', tb[op.b]);
    } else if (op.type === 'del') {
      pushSeg(left, 'del', ta[op.a]);
      if (mode !== 'char' && isWordToken(ta[op.a])) removedWords++;
    } else {
      pushSeg(right, 'add', tb[op.b]);
      if (mode !== 'char' && isWordToken(tb[op.b])) addedWords++;
    }
  }
  return { left, right, addedWords, removedWords };
}

function wordsIn(text) {
  let n = 0;
  for (const t of tokenizeWords(text)) if (isWordToken(t)) n++;
  return n;
}

/* ---------- Pairing removed/added lines inside a changed block ---------- */

function wordBag(text, opts) {
  const bag = new Map();
  let size = 0;
  for (const t of tokenizeWords(text)) {
    if (!isWordToken(t)) continue;
    const k = opts.ignoreCase ? t.toLowerCase() : t;
    bag.set(k, (bag.get(k) || 0) + 1);
    size++;
  }
  return { bag, size };
}

function similarity(x, y) {
  if (!x.size || !y.size) return 0;
  let common = 0;
  for (const [k, c] of x.bag) {
    const o = y.bag.get(k);
    if (o) common += Math.min(c, o);
  }
  return (2 * common) / (x.size + y.size);
}

const PAIR_THRESHOLD = 0.4;

function alignBlock(dels, adds, opts) {
  const out = [];
  if (dels.length === 1 && adds.length === 1) {
    out.push({ kind: 'pair', d: dels[0], a: adds[0] });
    return out;
  }
  if (dels.length * adds.length > 160000) {
    const n = Math.min(dels.length, adds.length);
    for (let i = 0; i < n; i++) out.push({ kind: 'pair', d: dels[i], a: adds[i] });
    for (let i = n; i < dels.length; i++) out.push({ kind: 'del', d: dels[i] });
    for (let i = n; i < adds.length; i++) out.push({ kind: 'add', a: adds[i] });
    return out;
  }
  const bd = dels.map((l) => wordBag(l.text, opts));
  const ba = adds.map((l) => wordBag(l.text, opts));
  const ops = diffSequence(
    dels.map((_, i) => i),
    adds.map((_, j) => j),
    (i, j) => similarity(bd[i], ba[j]) >= PAIR_THRESHOLD,
  );
  for (const op of ops) {
    if (op.type === 'del') out.push({ kind: 'del', d: dels[op.a] });
    else if (op.type === 'add') out.push({ kind: 'add', a: adds[op.b] });
    else out.push({ kind: 'pair', d: dels[op.a], a: adds[op.b] });
  }
  return out;
}

/* ---------- Main comparison ---------- */

/**
 * Compare two texts.
 * @param {string} original
 * @param {string} modified
 * @param {{level?:'line'|'word'|'char', ignoreWhitespace?:boolean, ignoreCase?:boolean, ignoreBlankLines?:boolean}} [options]
 */
export function compareTexts(original, modified, options = {}) {
  const opts = {
    level: options.level || 'word',
    ignoreWhitespace: !!options.ignoreWhitespace,
    ignoreCase: !!options.ignoreCase,
    ignoreBlankLines: !!options.ignoreBlankLines,
  };

  const toLines = (text) => {
    let lines = splitLines(text).map((t, i) => ({ n: i + 1, text: t }));
    if (opts.ignoreBlankLines) lines = lines.filter((l) => l.text.trim() !== '');
    for (const l of lines) l.key = normalizeLine(l.text, opts);
    return lines;
  };
  const A = toLines(original);
  const B = toLines(modified);
  const ops = diffSequence(
    A.map((l) => l.key),
    B.map((l) => l.key),
  );

  const rows = [];
  const stats = {
    addedWords: 0,
    removedWords: 0,
    changedLines: 0,
    addedLines: 0,
    removedLines: 0,
    modifiedLines: 0,
    unchangedLines: 0,
  };

  const lineObj = (l) => ({ n: l.n, text: l.text });

  function flush(dels, adds) {
    if (!dels.length && !adds.length) return;
    const entries =
      dels.length && adds.length
        ? alignBlock(dels, adds, opts)
        : [...dels.map((d) => ({ kind: 'del', d })), ...adds.map((a) => ({ kind: 'add', a }))];
    for (const e of entries) {
      if (e.kind === 'del') {
        rows.push({ type: 'del', left: lineObj(e.d), right: null });
        stats.removedLines++;
        stats.removedWords += wordsIn(e.d.text);
      } else if (e.kind === 'add') {
        rows.push({ type: 'add', left: null, right: lineObj(e.a) });
        stats.addedLines++;
        stats.addedWords += wordsIn(e.a.text);
      } else {
        const left = lineObj(e.d);
        const right = lineObj(e.a);
        const w = inlineDiff(e.d.text, e.a.text, 'word', opts);
        stats.addedWords += w.addedWords;
        stats.removedWords += w.removedWords;
        stats.modifiedLines++;
        if (opts.level === 'word') {
          left.segs = w.left;
          right.segs = w.right;
        } else if (opts.level === 'char') {
          const c = inlineDiff(e.d.text, e.a.text, 'char', opts);
          left.segs = c.left;
          right.segs = c.right;
        }
        rows.push({ type: 'change', left, right });
      }
    }
  }

  let dels = [];
  let adds = [];
  for (const op of ops) {
    if (op.type === 'equal') {
      flush(dels, adds);
      dels = [];
      adds = [];
      rows.push({ type: 'equal', left: lineObj(A[op.a]), right: lineObj(B[op.b]) });
      stats.unchangedLines++;
    } else if (op.type === 'del') dels.push(A[op.a]);
    else adds.push(B[op.b]);
  }
  flush(dels, adds);

  stats.changedLines = stats.addedLines + stats.removedLines + stats.modifiedLines;
  return {
    rows,
    stats,
    options: opts,
    identical: stats.changedLines === 0,
    exactlyEqual: original === modified,
  };
}

/* ---------- Plain-text export ---------- */

export function toUnifiedText(result, meta = {}) {
  const { stats, options } = result;
  const flags = [];
  if (options.ignoreWhitespace) flags.push('ignore whitespace');
  if (options.ignoreCase) flags.push('ignore capitalization');
  if (options.ignoreBlankLines) flags.push('ignore blank lines');
  const out = [];
  out.push(`${meta.title || 'Compare Text results'}`);
  if (meta.date) out.push(`Generated: ${meta.date}`);
  out.push(`Compare level: ${options.level}${flags.length ? ` | Options: ${flags.join(', ')}` : ''}`);
  out.push(
    `Summary: ${stats.addedWords} words added, ${stats.removedWords} words removed, ${stats.changedLines} changed lines ` +
      `(${stats.addedLines} added, ${stats.removedLines} removed, ${stats.modifiedLines} modified)`,
  );
  out.push('Legend: "-" removed line, "+" added line, two spaces = unchanged line');
  out.push('');
  if (result.identical) {
    out.push(result.exactlyEqual ? 'The texts are identical.' : 'No differences found with the selected options.');
    return out.join('\n') + '\n';
  }
  for (const r of result.rows) {
    if (r.type === 'equal') out.push('  ' + r.right.text);
    else if (r.type === 'del') out.push('- ' + r.left.text);
    else if (r.type === 'add') out.push('+ ' + r.right.text);
    else {
      out.push('- ' + r.left.text);
      out.push('+ ' + r.right.text);
    }
  }
  return out.join('\n') + '\n';
}
