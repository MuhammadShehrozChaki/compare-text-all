import './linenumbers.js';
import { compareTexts, toUnifiedText, countWords, splitLines } from '../lib/diff.js';
import { formatJson } from '../lib/format.js';
import { countChars } from '../lib/count.js';

const MAX_CHARS = 3_000_000;

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function appendSegs(parent, segs, fallbackText, markClass) {
  if (!segs) {
    parent.append(document.createTextNode(fallbackText));
    return;
  }
  for (const seg of segs) {
    if (seg.type === 'equal') parent.append(document.createTextNode(seg.text));
    else {
      const m = el('mark', markClass, seg.text);
      parent.append(m);
    }
  }
}

function init(root) {
  const mode = root.dataset.mode; // 'text' | 'code'
  const $ = (s) => root.querySelector(s);
  const left = $('[data-input="original"]');
  const right = $('[data-input="modified"]');
  const resultBox = $('[data-result]');
  const resultBody = $('[data-result-body]');
  const statsBox = $('[data-stats]');
  const summaryBox = $('[data-summary]');
  const noticeBox = $('[data-notice]');
  const liveRegion = $('[data-live]');
  const resultHeading = $('[data-result-heading]');
  const level = $('[data-opt="level"]');
  const optWs = $('[data-opt="ignoreWhitespace"]');
  const optCase = $('[data-opt="ignoreCase"]');
  const optBlank = $('[data-opt="ignoreBlankLines"]');
  const language = $('[data-opt="language"]');
  const jsonOpts = $('[data-json-opts]');
  const jsonPretty = $('[data-opt="jsonPretty"]');
  const jsonSort = $('[data-opt="jsonSort"]');
  const viewBtns = root.querySelectorAll('[data-view]');

  const state = { result: null, view: 'side', warnings: [] };

  /* ---------- helpers ---------- */
  function announce(msg) {
    liveRegion.textContent = '';
    // re-set on next frame so repeated identical messages are still announced
    requestAnimationFrame(() => (liveRegion.textContent = msg));
  }

  // Clear buttons only show when there is something to clear.
  function updateClearButtons() {
    const o = root.querySelector('[data-action="clear-original"]');
    const m = root.querySelector('[data-action="clear-modified"]');
    const all = root.querySelector('[data-action="clear-all"]');
    if (o) o.hidden = left.value === '';
    if (m) m.hidden = right.value === '';
    if (all) all.hidden = left.value === '' && right.value === '';
  }

  function writeCount(ta, key) {
    const c = root.querySelector(`[data-count="${key}"]`);
    if (!c) return;
    const v = ta.value;
    const lines = splitLines(v).length;
    c.textContent = `${lines.toLocaleString()} ${lines === 1 ? 'line' : 'lines'} · ${countWords(v).toLocaleString()} words · ${countChars(v).toLocaleString()} chars`;
  }

  // Typing recounts only the box that changed; in a long text the count waits for a pause so keystrokes stay instant.
  const LARGE_TEXT = 50_000;
  const countTimers = {};
  function updateCounts(e) {
    updateClearButtons();
    for (const [ta, key] of [
      [left, 'original'],
      [right, 'modified'],
    ]) {
      if (e && e.target !== ta) continue;
      clearTimeout(countTimers[key]);
      if (e && ta.value.length > LARGE_TEXT) countTimers[key] = setTimeout(() => writeCount(ta, key), 250);
      else writeCount(ta, key);
    }
  }

  /** Long comparisons take a moment: show it on the button and let the page paint before the work starts. */
  function runWithBusy(btn) {
    if (left.value.length + right.value.length < 200_000) {
      run({ scroll: true });
      return;
    }
    const label = btn.textContent;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.textContent = 'Comparing…';
    requestAnimationFrame(() =>
      setTimeout(() => {
        try {
          run({ scroll: true });
        } finally {
          btn.disabled = false;
          btn.removeAttribute('aria-busy');
          btn.textContent = label;
        }
      }, 0),
    );
  }

  function getOptions() {
    return {
      level: level.value,
      ignoreWhitespace: !!(optWs && optWs.checked),
      ignoreCase: !!(optCase && optCase.checked),
      ignoreBlankLines: !!(optBlank && optBlank.checked),
    };
  }

  function hideResult() {
    state.result = null;
    resultBox.hidden = true;
    resultBody.replaceChildren();
  }

  function syncJsonOpts() {
    if (!jsonOpts) return;
    jsonOpts.hidden = language.value !== 'json';
  }

  /* ---------- compare ---------- */
  function run({ scroll } = { scroll: false }) {
    let a = left.value;
    let b = right.value;

    if (a === '' && b === '') {
      hideResult();
      showEmptyNotice();
      return;
    }
    clearNotice();

    if (a.length + b.length > MAX_CHARS) {
      hideResult();
      showNotice(
        'error',
        'That is a lot of text for one comparison (over 3 million characters). Please compare smaller sections so your browser stays responsive.',
      );
      return;
    }

    const warnings = [];
    if (mode === 'code' && language.value === 'json' && (jsonPretty.checked || jsonSort.checked)) {
      const fmt = (text, label) => {
        try {
          return formatJson(text, { sort: jsonSort.checked, pretty: jsonPretty.checked });
        } catch (err) {
          warnings.push(`${label} is not valid JSON (${err.message}). It was compared as plain text.`);
          return text;
        }
      };
      a = fmt(a, 'The original text');
      b = fmt(b, 'The changed text');
    }

    const t0 = performance.now();
    const result = compareTexts(a, b, getOptions());
    result.ms = Math.round(performance.now() - t0);
    state.result = result;
    state.warnings = warnings;
    render();
    if (scroll) {
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
      resultHeading.focus({ preventScroll: true });
    }
    const s = result.stats;
    announce(
      result.identical
        ? 'No differences found.'
        : `Comparison complete: ${s.addedWords} words added, ${s.removedWords} words removed, ${s.changedLines} changed lines.`,
    );
  }

  function showNotice(kind, text) {
    noticeBox.hidden = false;
    noticeBox.className = `notice notice-${kind}`;
    noticeBox.textContent = text;
  }
  function clearNotice() {
    noticeBox.hidden = true;
    noticeBox.textContent = '';
  }
  function showEmptyNotice() {
    showNotice('info', 'Paste or type text into at least one of the boxes above, then press Compare.');
  }

  /* ---------- rendering ---------- */
  function stat(label, value, cls, sign) {
    const box = el('div', `stat ${cls}`);
    box.append(el('span', 'stat-value', `${sign || ''}${value.toLocaleString()}`), el('span', 'stat-label', label));
    return box;
  }

  function render() {
    const r = state.result;
    if (!r) return;
    resultBox.hidden = false;
    const s = r.stats;

    const plural = (n, word) => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;
    statsBox.replaceChildren(
      stat('words added', s.addedWords, 'stat-add', '+'),
      stat('words removed', s.removedWords, 'stat-del', '−'),
      stat('lines changed', s.changedLines, 'stat-neutral'),
    );
    summaryBox.textContent = r.identical
      ? 'Nothing changed between the two versions.'
      : `Compared to the original, the changed version has ${plural(s.addedWords, 'new word')} and is missing ${plural(s.removedWords, 'old word')}, across ${plural(s.changedLines, 'changed line')}.`;

    const frag = document.createDocumentFragment();
    for (const w of state.warnings) frag.append(el('p', 'notice notice-warn', w));

    if (r.identical) {
      const ok = el('div', 'notice notice-ok');
      ok.setAttribute('role', 'status');
      ok.append(
        el('strong', '', r.exactlyEqual ? 'The texts are identical.' : 'No differences found.'),
        document.createTextNode(
          r.exactlyEqual
            ? ' Both versions match exactly.'
            : ' The texts only differ in whitespace, capitalization or blank lines, which are ignored by your current options.',
        ),
      );
      frag.append(ok);
      resultBody.replaceChildren(frag);
      setToolsDisabled(false);
      return;
    }

    frag.append(state.view === 'side' ? renderSide(r.rows) : renderUnified(r.rows));
    resultBody.replaceChildren(frag);
    setToolsDisabled(false);
  }

  function setToolsDisabled(disabled) {
    root.querySelectorAll('[data-needs-result]').forEach((b) => (b.disabled = disabled));
  }

  function cell(side, kind, markClass) {
    // side: {n,text,segs} | null
    const num = el('span', 'ln', side ? String(side.n) : '');
    const txt = el('span', 'txt');
    txt.dir = 'auto';
    if (kind && side) txt.append(el('span', 'sr-only', kind === 'del' ? 'Removed: ' : 'Added: '));
    if (side) appendSegs(txt, side.segs, side.text, markClass);
    if (kind) txt.dataset.mark = kind === 'del' ? '−' : '+';
    return [num, txt];
  }

  function renderSide(rows) {
    const wrap = el('div', 'diff diff-side');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Side-by-side comparison');
    const head = el('div', 'diff-row diff-head');
    head.append(el('span', 'ln'), el('span', 'txt', 'Original'), el('span', 'ln'), el('span', 'txt', 'Changed'));
    wrap.append(head);
    function addRow(r, ref) {
      const row = el('div', `diff-row row-${r.type}`);
      const delKind = r.type === 'del' || r.type === 'change' ? 'del' : null;
      const addKind = r.type === 'add' || r.type === 'change' ? 'add' : null;
      const [ln1, t1] = cell(r.left, delKind, 'mk-del');
      const [ln2, t2] = cell(r.right, addKind, 'mk-add');
      if (delKind) t1.classList.add('is-del');
      else if (!r.left) t1.classList.add('is-empty');
      if (addKind) t2.classList.add('is-add');
      else if (!r.right) t2.classList.add('is-empty');
      row.append(ln1, t1, ln2, t2);
      wrap.insertBefore(row, ref || null);
      return row;
    }
    appendPaged(wrap, rows, addRow);
    return wrap;
  }

  /** Long runs of unchanged lines collapse into one button, so a 20,000 line file stays fast and the changes stay in view. */
  const FOLD_CONTEXT = 3;
  const FOLD_MIN = 6;
  function appendFolded(wrap, rows, addRow, edge = { first: true, last: true }) {
    let i = 0;
    while (i < rows.length) {
      if (rows[i].type !== 'equal') { addRow(rows[i++]); continue; }
      let j = i;
      while (j < rows.length && rows[j].type === 'equal') j++;
      const keepHead = i === 0 && edge.first ? 0 : FOLD_CONTEXT;
      const keepTail = j === rows.length && edge.last ? 0 : FOLD_CONTEXT;
      const hidden = j - i - keepHead - keepTail;
      if (hidden < FOLD_MIN) {
        for (let k = i; k < j; k++) addRow(rows[k]);
      } else {
        for (let k = i; k < i + keepHead; k++) addRow(rows[k]);
        const fold = el('div', 'diff-fold');
        const btn = el('button', 'btn btn-ghost btn-sm', `Show ${hidden.toLocaleString()} unchanged lines`);
        btn.type = 'button';
        const hiddenRows = rows.slice(i + keepHead, j - keepTail);
        btn.addEventListener('click', () => {
          let first = null;
          for (const r of hiddenRows) { const made = addRow(r, fold); if (!first) first = made; }
          fold.remove();
          if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
        });
        fold.append(btn);
        wrap.append(fold);
        for (let k = j - keepTail; k < j; k++) addRow(rows[k]);
      }
      i = j;
    }
  }

  /** When thousands of lines changed, nothing can fold. Render the changes in pages so the first screen is instant, and let the reader load more. */
  const PAGE_ROWS = 400;
  function appendPaged(wrap, rows, addRow) {
    const ends = [];
    let changed = 0;
    rows.forEach((r, i) => { if (r.type !== 'equal' && ++changed % PAGE_ROWS === 0 && i + 1 < rows.length) ends.push(i + 1); });
    if (!ends.length) { appendFolded(wrap, rows, addRow); return; }
    ends.push(rows.length);
    const total = changed;
    function page(n) {
      const start = n === 0 ? 0 : ends[n - 1];
      appendFolded(wrap, rows.slice(start, ends[n]), addRow, { first: n === 0, last: n === ends.length - 1 });
      if (n === ends.length - 1) return;
      const more = el('div', 'diff-fold');
      const left = total - (n + 1) * PAGE_ROWS;
      const btn = el('button', 'btn btn-ghost btn-sm', `Show next ${Math.min(PAGE_ROWS, left).toLocaleString()} of ${left.toLocaleString()} remaining changes`);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        const before = more.previousElementSibling;
        more.remove();
        page(n + 1);
        const next = before && before.nextElementSibling;
        if (next) { next.tabIndex = -1; next.focus({ preventScroll: true }); }
      });
      more.append(btn);
      wrap.append(more);
    }
    page(0);
  }

  function renderUnified(rows) {
    const wrap = el('div', 'diff diff-unified');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Unified comparison');
    function line(oldN, newN, kind, side, markClass, ref) {
      const row = el('div', `diff-row row-${kind}`);
      const txt = el('span', `txt ${kind === 'del' ? 'is-del' : kind === 'add' ? 'is-add' : ''}`);
      txt.dir = 'auto';
      if (kind !== 'equal') txt.append(el('span', 'sr-only', kind === 'del' ? 'Removed: ' : 'Added: '));
      appendSegs(txt, side.segs, side.text, markClass);
      txt.dataset.mark = kind === 'del' ? '−' : kind === 'add' ? '+' : '';
      row.append(el('span', 'ln', oldN ?? ''), el('span', 'ln', newN ?? ''), txt);
      wrap.insertBefore(row, ref || null);
      return row;
    }
    function addRow(r, ref) {
      if (r.type === 'equal') return line(r.left.n, r.right.n, 'equal', r.right, undefined, ref);
      if (r.type === 'del') return line(r.left.n, '', 'del', r.left, 'mk-del', ref);
      if (r.type === 'add') return line('', r.right.n, 'add', r.right, 'mk-add', ref);
      const first = line(r.left.n, '', 'del', r.left, 'mk-del', ref);
      line('', r.right.n, 'add', r.right, 'mk-add', ref);
      return first;
    }
    appendPaged(wrap, rows, addRow);
    return wrap;
  }

  /* ---------- actions ---------- */
  function currentExport() {
    const title = mode === 'code' ? 'Code Compare results' : 'TextDiff results';
    return toUnifiedText(state.result, { title, date: new Date().toISOString() });
  }

  async function copyResults() {
    if (!state.result) return;
    const text = currentExport();
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
    }
    flash($('[data-action="copy"]'), ok ? 'Copied!' : 'Copy failed');
    announce(ok ? 'Results copied to clipboard.' : 'Could not copy results.');
  }

  function flash(btn, label) {
    const original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    btn.textContent = label;
    clearTimeout(btn._t);
    btn._t = setTimeout(() => (btn.textContent = original), 1600);
  }

  function setView(view) {
    state.view = view;
    viewBtns.forEach((b) => {
      const on = b.dataset.view === view;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-active', on);
    });
    if (state.result) render();
  }

  function swap(btn) {
    [left.value, right.value] = [right.value, left.value];
    if (btn) flash(btn, 'Swapped!');
    updateCounts();
    if (state.result) run();
    announce('Original and changed text swapped.');
  }

  function clearOne(which, btn) {
    const ta = which === 'original' ? left : right;
    ta.value = '';
    updateCounts();
    hideResult();
    clearNotice();
    if (btn) flash(btn, 'Cleared!');
  }

  function clearAll(btn) {
    left.value = '';
    right.value = '';
    updateCounts();
    hideResult();
    clearNotice();
    if (btn) flash(btn, 'Cleared!');
    announce('Both text boxes cleared.');
  }

  /* ---------- events ---------- */
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn || btn.disabled) return;
    switch (btn.dataset.action) {
      case 'compare':
        runWithBusy(btn);
        break;
      case 'swap':
        swap(btn);
        break;
      case 'clear-all':
        clearAll(btn);
        break;
      case 'clear-original':
        clearOne('original', btn);
        break;
      case 'clear-modified':
        clearOne('modified', btn);
        break;
      case 'copy':
        copyResults();
        break;
    }
  });
  viewBtns.forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));

  for (const input of [level, optWs, optCase, optBlank, jsonPretty, jsonSort]) {
    if (input) input.addEventListener('change', () => state.result && run());
  }
  if (language) {
    language.addEventListener('change', () => {
      syncJsonOpts();
      if (state.result) run();
    });
  }
  for (const ta of [left, right]) {
    ta.addEventListener('input', updateCounts);
    ta.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        const cmp = root.querySelector('button[data-action="compare"]');
        if (cmp && !cmp.disabled) runWithBusy(cmp);
      }
    });
  }

  // Phones get the compact unified view first (side-by-side needs horizontal scrolling there).
  if (window.matchMedia('(max-width: 760px)').matches) setView('unified');
  syncJsonOpts();
  updateCounts();
  setToolsDisabled(true);
  root.dataset.ready = 'true';
}

document.querySelectorAll('[data-comparer]').forEach(init);
