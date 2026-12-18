import { CASES, prepareSource } from '../lib/case.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

function flash(btn, label) {
  const original = btn.dataset.label || btn.textContent;
  btn.dataset.label = original;
  btn.textContent = label;
  clearTimeout(btn._t);
  btn._t = setTimeout(() => (btn.textContent = original), 1500);
}

const MAX_HISTORY = 50;

function initCase(root) {
  const input = root.querySelector('[data-input]');
  const counts = root.querySelector('[data-counts]');
  const status = root.querySelector('[data-status]');
  const turkish = root.querySelector('[data-turkish]');
  const acronyms = root.querySelector('[data-acronyms]');
  const rows = { text: root.querySelector('[data-row="text"]'), code: root.querySelector('[data-row="code"]') };
  const btn = (name) => root.querySelector(`[data-action="${name}"]`);
  const undoBtn = btn('undo');
  const history = [];
  // The case that produced the text now in the box. Null once the user types, pastes, clears or undoes.
  let last = null;

  function updateCounts() {
    const t = input.value;
    const words = t.trim() ? t.trim().split(/\s+/).length : 0;
    const lines = t === '' ? 0 : t.split(/\r\n|\r|\n/).length;
    counts.textContent = `Characters: ${t.length.toLocaleString()} | Words: ${words.toLocaleString()} | Lines: ${lines.toLocaleString()}`;
    undoBtn.disabled = history.length === 0;
  }

  function say(msg) {
    status.textContent = msg;
  }

  function apply(c) {
    if (input.value === '') {
      say('Type or paste some text first, then click a case.');
      input.focus();
      return;
    }
    const o = { turkish: turkish.checked, keepAcronyms: acronyms.checked };
    const prev = last && last.out === input.value ? last.c : null;
    const next = c.fn(prepareSource(c, prev, input.value, o), o);
    const changed = next !== input.value;
    if (changed) {
      history.push(input.value);
      if (history.length > MAX_HISTORY) history.shift();
      input.value = next;
    }
    last = { c, out: input.value };
    say(changed ? `Converted to ${c.name}.` : `Nothing changed: the text is already in ${c.name}.`);
    updateCounts();
  }

  for (const c of CASES) {
    const b = el('button', 'case-btn', c.name);
    b.type = 'button';
    if (c.note) b.title = c.note;
    b.addEventListener('click', () => apply(c));
    rows[c.group].append(b);
  }

  input.addEventListener('input', () => {
    history.length = 0;
    last = null;
    say('');
    updateCounts();
  });

  btn('copy').addEventListener('click', async (e) => {
    if (input.value === '') return say('Nothing to copy yet.');
    flash(e.currentTarget, (await copyText(input.value)) ? 'Copied!' : 'Press Ctrl+C');
  });

  btn('download').addEventListener('click', () => {
    if (input.value === '') return say('Nothing to download yet.');
    const url = URL.createObjectURL(new Blob([input.value], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'text.txt';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  undoBtn.addEventListener('click', () => {
    if (!history.length) return;
    input.value = history.pop();
    last = null;
    say('Undone.');
    updateCounts();
  });

  btn('clear').addEventListener('click', (e) => {
    if (input.value !== '') history.push(input.value);
    input.value = '';
    last = null;
    say('');
    updateCounts();
    input.focus();
    flash(e.currentTarget, 'Cleared!');
  });

  updateCounts();
}

document.querySelectorAll('[data-tool="case"]').forEach(initCase);
