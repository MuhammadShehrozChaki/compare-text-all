import { CASES } from '../lib/case.js';

const SAMPLE = 'the quick brown fox jumps over the lazy dog';
const PREVIEW_LIMIT = 600;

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

function initCase(root) {
  const input = root.querySelector('[data-input]');
  const clearBtn = root.querySelector('[data-clear]');
  const turkish = root.querySelector('[data-turkish]');
  const acronyms = root.querySelector('[data-acronyms]');
  const meta = root.querySelector('[data-meta]');
  const grids = { text: root.querySelector('[data-grid="text"]'), code: root.querySelector('[data-grid="code"]') };

  const cards = CASES.map((c) => {
    const card = el('article', 'case-card');
    const head = el('div', 'case-head');
    head.append(el('h3', 'case-name', c.name));
    if (c.note) head.append(el('p', 'case-note', c.note));
    const out = el('div', 'case-out');
    out.setAttribute('dir', 'auto');
    const foot = el('div', 'case-foot');
    const copy = el('button', 'btn btn-sm', 'Copy');
    copy.type = 'button';
    const use = el('button', 'btn btn-sm btn-ghost', 'Use as input');
    use.type = 'button';
    foot.append(copy, use);
    card.append(head, out, foot);
    grids[c.group].append(card);

    let full = '';
    copy.addEventListener('click', async () => flash(copy, (await copyText(full)) ? 'Copied!' : 'Press Ctrl+C'));
    use.addEventListener('click', () => {
      input.value = full;
      input.focus();
      update();
    });
    return {
      c,
      render(text, opts, isSample) {
        full = isSample ? '' : c.fn(text, opts);
        const shown = isSample ? c.fn(SAMPLE, opts) : full;
        out.classList.toggle('is-sample', isSample);
        out.textContent = shown.length > PREVIEW_LIMIT ? shown.slice(0, PREVIEW_LIMIT) + '…' : shown;
        copy.disabled = isSample;
        use.disabled = isSample;
        card.classList.toggle('is-truncated', !isSample && shown.length > PREVIEW_LIMIT);
        copy.title = !isSample && shown.length > PREVIEW_LIMIT ? 'Copies the full result, not only the preview' : '';
      },
    };
  });

  function update() {
    const text = input.value;
    const isSample = text.trim() === '';
    clearBtn.hidden = text === '';
    const opts = { turkish: turkish.checked, keepAcronyms: acronyms.checked };
    for (const card of cards) card.render(text, opts, isSample);
    if (isSample) {
      meta.textContent = 'Showing a sample. Type or paste your own text above and every case updates at once.';
    } else {
      const words = text.trim().split(/\s+/).length;
      const long = text.length > PREVIEW_LIMIT ? ` Long results are previewed here; Copy always copies the full text.` : '';
      meta.textContent = `${text.length.toLocaleString()} ${text.length === 1 ? "character" : "characters"}, ${words.toLocaleString()} ${words === 1 ? "word" : "words"}.${long}`;
    }
  }

  input.addEventListener('input', update);
  turkish.addEventListener('change', update);
  acronyms.addEventListener('change', update);
  clearBtn.addEventListener('click', (e) => {
    input.value = '';
    update();
    input.focus();
    flash(e.currentTarget, 'Cleared!');
  });
  update();
}

document.querySelectorAll('[data-tool="case"]').forEach(initCase);
