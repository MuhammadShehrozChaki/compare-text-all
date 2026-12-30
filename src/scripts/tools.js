import './linenumbers.js';
import { analyze, countOccurrences } from '../lib/count.js';

const fmt = (n) => n.toLocaleString();

function card(label, value, cls = '') {
  const box = document.createElement('div');
  box.className = `stat ${cls}`.trim();
  const v = document.createElement('span');
  v.className = 'stat-value';
  v.textContent = fmt(value);
  const l = document.createElement('span');
  l.className = 'stat-label';
  l.textContent = label;
  box.append(v, l);
  return box;
}

function initAlphabet(root) {
  const input = root.querySelector('[data-input]');
  const stats = root.querySelector('[data-stats]');
  const verdict = root.querySelector('[data-verdict]');
  const breakdownBox = root.querySelector('[data-breakdown-box]');
  const breakdown = root.querySelector('[data-breakdown]');

  const labels = {
    upper: 'Your text is all CAPITAL letters.',
    lower: 'Your text is all small (lowercase) letters.',
    mixed: 'Your text has both capital and small letters.',
    none: 'No letters found yet. Type or paste some text above.',
  };

  const clearBtn = root.querySelector('[data-clear]');

  function update() {
    clearBtn.hidden = input.value === '';
    const a = analyze(input.value);
    verdict.textContent = labels[a.style];
    stats.replaceChildren(
      card('Capital letters (A–Z)', a.upper, 'stat-add'),
      card('Small letters (a–z)', a.lower, 'stat-del'),
      card('Total letters', a.letters),
      card('Digits (0–9)', a.digits),
      card('Spaces', a.spaces),
      card('Symbols', a.symbols),
    );

    // Letters A to Z that appear at least once, with the capital and small count of each.
    const items = [];
    for (let i = 0; i < 26; i++) {
      const up = a.upperAZ[i];
      const low = a.lowerAZ[i];
      if (!up && !low) continue;
      const li = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = String.fromCharCode(65 + i) + String.fromCharCode(97 + i);
      const counts = document.createElement('span');
      counts.textContent = `${String.fromCharCode(65 + i)} ${up} · ${String.fromCharCode(97 + i)} ${low}`;
      li.append(name, counts);
      items.push(li);
    }
    breakdown.replaceChildren(...items);
    breakdownBox.hidden = items.length === 0;
  }

  input.addEventListener('input', update);
  root.querySelector('[data-clear]').addEventListener('click', (e) => {
    input.value = '';
    update();
    flash(e.currentTarget, 'Cleared!');
  });
  update();
}

function initCounter(root) {
  const input = root.querySelector('[data-input]');
  const find = root.querySelector('[data-find]');
  const matchCase = root.querySelector('[data-match-case]');
  const stats = root.querySelector('[data-stats]');
  const findResult = root.querySelector('[data-find-result]');

  const clearBtn = root.querySelector('[data-clear]');

  function update() {
    clearBtn.hidden = input.value === '' && find.value === '';
    const a = analyze(input.value);
    stats.replaceChildren(
      card('Characters', a.chars, 'stat-neutral'),
      card('Characters (no spaces)', a.charsNoSpaces),
      card('Letters', a.letters),
      card('Words', a.words),
      card('Lines', a.lines),
    );
    const needle = find.value;
    if (!needle) {
      findResult.textContent = 'Type a number or character above to count how many times it appears in your text.';
      findResult.className = 'find-result';
    } else {
      const n = countOccurrences(input.value, needle, matchCase.checked);
      findResult.className = 'find-result has-result';
      findResult.replaceChildren();
      const strong = document.createElement('strong');
      strong.textContent = fmt(n);
      findResult.append(strong, document.createTextNode(` ${n === 1 ? 'time' : 'times'} — “${needle}” appears in your text.`));
    }
  }

  input.addEventListener('input', update);
  find.addEventListener('input', update);
  matchCase.addEventListener('change', update);
  root.querySelector('[data-clear]').addEventListener('click', (e) => {
    input.value = '';
    find.value = '';
    update();
    flash(e.currentTarget, 'Cleared!');
  });
  update();
}

function flash(btn, label) {
  const original = btn.dataset.label || btn.textContent;
  btn.dataset.label = original;
  btn.textContent = label;
  clearTimeout(btn._t);
  btn._t = setTimeout(() => (btn.textContent = original), 1600);
}

document.querySelectorAll('[data-tool="alphabet"]').forEach(initAlphabet);
document.querySelectorAll('[data-tool="counter"]').forEach(initCounter);
