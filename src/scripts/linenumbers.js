// Adds a line-number gutter to every <textarea class="editor"> on the page.
// Numbers follow logical lines (split on newline). When a long line wraps, its number
// stays at the top of the wrapped block, like a code editor. Display only: it never changes the value.

const valueDesc = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
const MAX_MEASURED_LINES = 4000;
// Above this many characters the gutter updates after a short pause in typing instead of on every keystroke.
const LARGE_TEXT = 100_000;

function enhance(ta) {
  if (ta.closest('.editor-wrap')) return;

  const wrap = document.createElement('div');
  wrap.className = 'editor-wrap';
  const gutter = document.createElement('div');
  gutter.className = 'gutter';
  gutter.setAttribute('aria-hidden', 'true');
  const inner = document.createElement('div');
  inner.className = 'gutter-inner';
  gutter.appendChild(inner);
  ta.parentNode.insertBefore(wrap, ta);
  wrap.append(gutter, ta);

  const mirror = document.createElement('div');
  mirror.className = 'gutter-mirror';
  mirror.setAttribute('aria-hidden', 'true');
  wrap.appendChild(mirror);

  let queued = false;
  let idleTimer = 0;
  const schedule = () => {
    if (valueDesc.get.call(ta).length > LARGE_TEXT) {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(render, 300);
      return;
    }
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      render();
    });
  };

  function render() {
    const lines = ta.value.split('\n');
    // Too many lines to measure wrapping: stop wrapping instead, so every number stays beside its line.
    const noWrap = lines.length > MAX_MEASURED_LINES;
    if (ta.classList.contains('editor-nowrap') !== noWrap) {
      ta.classList.toggle('editor-nowrap', noWrap);
      ta.setAttribute('wrap', noWrap ? 'off' : 'soft');
    }
    const cs = getComputedStyle(ta);
    const lineHeight = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
    const digits = String(lines.length).length;

    gutter.style.width = Math.max(2, digits) + 'ch';
    gutter.style.fontSize = cs.fontSize;
    gutter.style.lineHeight = lineHeight + 'px';
    inner.style.paddingTop = cs.paddingTop;

    // Measure wrapped height of each line only when the textarea wraps text.
    let heights = null;
    const wraps = cs.whiteSpace !== 'pre' && cs.whiteSpace !== 'nowrap';
    // A single line needs no measuring: it only ever shows the number 1.
    if (wraps && lines.length > 1 && lines.length <= MAX_MEASURED_LINES) {
      const width = ta.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (width > 0) {
        mirror.style.width = width + 'px';
        mirror.style.font = cs.font;
        mirror.style.letterSpacing = cs.letterSpacing;
        mirror.style.tabSize = cs.tabSize;
        const frag = document.createDocumentFragment();
        for (const line of lines) {
          const d = document.createElement('div');
          d.textContent = line === '' ? '​' : line;
          frag.appendChild(d);
        }
        mirror.replaceChildren(frag);
        heights = Array.from(mirror.children, (c) => c.offsetHeight);
        mirror.replaceChildren();
      }
    }

    if (heights && heights.some((h) => h > lineHeight + 0.5)) {
      // Some lines wrap: one block per line so each number can take its line's height.
      const out = document.createDocumentFragment();
      for (let i = 0; i < lines.length; i++) {
        const d = document.createElement('div');
        d.textContent = String(i + 1);
        if (heights[i] > lineHeight + 0.5) d.style.height = heights[i] + 'px';
        out.appendChild(d);
      }
      inner.replaceChildren(out);
    } else {
      // Nothing wraps: a single text node is far cheaper for very long inputs.
      let t = '1';
      for (let i = 2; i <= lines.length; i++) t += '\n' + i;
      inner.replaceChildren(document.createTextNode(t));
    }
    sync();
  }

  function sync() {
    inner.style.transform = `translateY(${-ta.scrollTop}px)`;
  }

  // Catch programmatic changes (Clear, Swap) as well as typing.
  Object.defineProperty(ta, 'value', {
    configurable: true,
    get() { return valueDesc.get.call(this); },
    set(v) { valueDesc.set.call(this, v); schedule(); },
  });

  ta.addEventListener('input', schedule);
  ta.addEventListener('scroll', sync);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(schedule).observe(ta);
  render();
}

document.querySelectorAll('textarea.editor').forEach(enhance);
