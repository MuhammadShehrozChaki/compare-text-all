import './linenumbers.js';
import { wordStats, LIMITS } from '../lib/words.js';

const fmt = (n) => (typeof n === 'number' ? n.toLocaleString() : n);

function card(label, value) {
  const box = document.createElement('div');
  box.className = 'stat';
  const v = document.createElement('span');
  v.className = 'stat-value';
  v.textContent = fmt(value);
  const l = document.createElement('span');
  l.className = 'stat-label';
  l.textContent = label;
  box.append(v, l);
  return box;
}

function initWords(root) {
  const input = root.querySelector('[data-input]');
  const stats = root.querySelector('[data-stats]');
  const kwBody = root.querySelector('[data-keywords]');
  const kwEmpty = root.querySelector('[data-keywords-empty]');
  const kwTable = root.querySelector('[data-keywords-table]');
  const common = root.querySelector('[data-ignore-common]');
  const limitsEl = root.querySelector('[data-limits]');
  const clearBtn = root.querySelector('[data-clear]');

  const limitRows = LIMITS.map((l) => {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.className = 'limit-name';
    name.textContent = l.name;
    const bar = document.createElement('span');
    bar.className = 'limit-bar';
    const fill = document.createElement('span');
    fill.className = 'limit-fill';
    bar.append(fill);
    const note = document.createElement('span');
    note.className = 'limit-note';
    li.append(name, bar, note);
    limitsEl.append(li);
    return { l, li, fill, note };
  });

  function update() {
    const text = input.value;
    clearBtn.hidden = text === '';
    const s = wordStats(text, { ignoreCommon: common.checked });
    stats.replaceChildren(
      card('Words', s.words),
      card('Characters', s.chars),
      card('Characters (no spaces)', s.charsNoSpaces),
      card('Sentences', s.sentences),
      card('Paragraphs', s.paragraphs),
      card('Unique words', s.unique),
      card('Reading time', s.reading),
      card('Speaking time', s.speaking),
      card('Average word length', s.avgWordLength),
      card('Longest word', s.longest || '–'),
    );

    kwBody.replaceChildren(
      ...s.top.map((k) => {
        const tr = document.createElement('tr');
        for (const v of [k.word, String(k.count), `${k.percent}%`]) {
          const td = document.createElement('td');
          td.textContent = v;
          tr.append(td);
        }
        return tr;
      }),
    );
    kwTable.hidden = s.top.length === 0;
    kwEmpty.hidden = s.top.length !== 0;
    kwEmpty.textContent = s.words === 0 ? 'Type or paste some text to see the words you use most.' : 'No word is used twice yet.';

    for (const r of limitRows) {
      const left = r.l.max - s.chars;
      const over = left < 0;
      r.li.classList.toggle('is-over', over);
      r.fill.style.width = `${Math.min(100, (s.chars / r.l.max) * 100)}%`;
      r.note.textContent = over
        ? `${s.chars.toLocaleString()} / ${r.l.max.toLocaleString()} (${(-left).toLocaleString()} over)`
        : `${s.chars.toLocaleString()} / ${r.l.max.toLocaleString()} (${left.toLocaleString()} left)`;
    }
  }

  input.addEventListener('input', update);
  common.addEventListener('change', update);
  clearBtn.addEventListener('click', () => {
    input.value = '';
    update();
    input.focus();
  });
  update();
}

document.querySelectorAll('[data-tool="words"]').forEach(initWords);
