// Generates the original SVG illustrations used by the blog.
// Run: node scripts/generate-images.mjs
// (The PNG social-share versions in public/images/og are rendered from the SVGs in scripts/og-src.)
import { writeFileSync } from 'node:fs';

const C = {
  ink: '#1c2130', muted: '#8b93a7', line: '#dfe3f3', border: '#d4d8ee', accent: '#5156d6',
  accentSoft: '#eef0ff', addBg: '#a6e3bb', addInk: '#1a9a4c', delBg: '#f6b4b0', delInk: '#d8473c',
};
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

/* ---------- shared building blocks ---------- */
function bar(x, y, w, kind = 'plain', h = 16) {
  const fill = kind === 'add' ? C.addBg : kind === 'del' ? C.delBg : C.line;
  const out = [`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`];
  return out.join('');
}
function docPanel(x, y, w, h, rows, { tag }) {
  const parts = [];
  parts.push(`<rect x="${x + 8}" y="${y + 10}" width="${w}" height="${h}" rx="22" fill="${C.accentSoft}"/>`);
  parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="#fff" stroke="${C.border}" stroke-width="3"/>`);
  // header pill
  parts.push(`<rect x="${x + 28}" y="${y + 26}" width="${tag === 'old' ? 86 : 104}" height="14" rx="7" fill="${C.accent}" opacity="${tag === 'old' ? 0.35 : 0.9}"/>`);
  let ry = y + 74;
  for (const r of rows) {
    if (r.kind === 'del') parts.push(`<rect x="${x + 22}" y="${ry - 8}" width="${w - 44}" height="32" rx="10" fill="#fdeceb"/><rect x="${x + 22}" y="${ry - 8}" width="6" height="32" rx="3" fill="${C.delInk}"/>`);
    if (r.kind === 'add') parts.push(`<rect x="${x + 22}" y="${ry - 8}" width="${w - 44}" height="32" rx="10" fill="#e7f7ed"/><rect x="${x + 22}" y="${ry - 8}" width="6" height="32" rx="3" fill="${C.addInk}"/>`);
    parts.push(bar(x + 44, ry, r.w, r.kind));
    ry += 50;
  }
  return parts.join('');
}
const svgWrap = (w, h, body, title, desc) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d"><title id="t">${title}</title><desc id="d">${desc}</desc><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>\n`;

/* ---------- Featured image 1 ---------- */
function featured1() {
  const left = [
    { w: 270 }, { w: 220 }, { w: 250, kind: 'del' }, { w: 190 }, { w: 240 }, { w: 200, kind: 'del' }, { w: 160 },
  ];
  const right = [
    { w: 270 }, { w: 220 }, { w: 290, kind: 'add' }, { w: 190 }, { w: 240 }, { w: 230, kind: 'add' }, { w: 170, kind: 'add' },
  ];
  let b = '';
  b += `<circle cx="70" cy="560" r="150" fill="${C.accentSoft}" opacity=".6"/><circle cx="1150" cy="70" r="120" fill="${C.accentSoft}" opacity=".6"/>`;
  b += docPanel(120, 100, 400, 430, left, { tag: 'old' });
  b += docPanel(680, 100, 400, 430, right, { tag: 'new' });
  // compare arrows
  b += `<circle cx="600" cy="315" r="50" fill="${C.accent}"/>`;
  b += `<path d="M578 303h40m0 0-11-11m11 11-11 11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += `<path d="M622 331h-40m0 0 11-11m-11 11 11 11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`;
  return svgWrap(1200, 630, b, 'Comparing two text files', 'Two document panels side by side. The left, original document has removed lines highlighted in red. The right, updated document has added lines highlighted in green. An arrow badge between them represents the comparison.');
}

/* ---------- Featured image 2 ---------- */
function featured2() {
  const left = [{ w: 240 }, { w: 200 }, { w: 220, kind: 'del' }, { w: 170 }, { w: 230 }, { w: 190 }, { w: 150 }];
  const right = [{ w: 240 }, { w: 200 }, { w: 235, kind: 'add' }, { w: 170 }, { w: 230 }, { w: 200 }, { w: 150 }];
  let b = '';
  b += `<circle cx="1120" cy="560" r="150" fill="${C.accentSoft}" opacity=".6"/><circle cx="90" cy="70" r="110" fill="${C.accentSoft}" opacity=".6"/>`;
  b += docPanel(70, 100, 350, 430, left, { tag: 'old' });
  b += docPanel(480, 100, 350, 430, right, { tag: 'new' });
  // magnifier centred on the changed row of the right document
  const cx = 800, cy = 285, r = 138;
  b += `<defs><clipPath id="lens"><circle cx="${cx}" cy="${cy}" r="${r - 8}"/></clipPath></defs>`;
  b += `<line x1="${cx + 98}" y1="${cy + 98}" x2="${cx + 205}" y2="${cy + 205}" stroke="#3b3f9e" stroke-width="30" stroke-linecap="round"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>`;
  b += `<g clip-path="url(#lens)">`;
  b += `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" fill="#f8f9ff"/>`;
  // magnified rows
  b += `<rect x="${cx - 120}" y="${cy - 80}" width="170" height="26" rx="13" fill="${C.line}"/>`;
  b += `<rect x="${cx - 120}" y="${cy - 28}" width="96" height="26" rx="13" fill="${C.delBg}"/>`;
  b += `<line x1="${cx - 112}" y1="${cy - 15}" x2="${cx - 32}" y2="${cy - 15}" stroke="${C.delInk}" stroke-width="4" stroke-linecap="round"/>`;
  b += `<rect x="${cx - 14}" y="${cy - 28}" width="110" height="26" rx="13" fill="${C.addBg}"/>`;
  b += `<rect x="${cx - 120}" y="${cy + 24}" width="210" height="26" rx="13" fill="${C.line}"/>`;
  b += `<rect x="${cx - 120}" y="${cy + 76}" width="120" height="26" rx="13" fill="${C.line}"/>`;
  b += `</g>`;
  b += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="16"/>`;
  return svgWrap(1200, 630, b, 'Finding differences between two texts', 'Two text documents side by side. A magnifying glass over the right document highlights a removed word in red and an added word in green.');
}

/* ---------- Diagram: comparison methods ---------- */
function methodsDiagram() {
  const CW = 12; // monospace char width at 20px (enforced with textLength)
  const fs = 20;
  const mono = (x, y, text) => `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${fs}" fill="${C.ink}" textLength="${text.length * CW}" lengthAdjust="spacing" xml:space="preserve">${text}</text>`;
  const hi = (x, y, chars, col, strike) =>
    `<rect x="${x - 2}" y="${y - 19}" width="${chars * CW + 4}" height="28" rx="6" fill="${col}"/>` +
    (strike ? `<line x1="${x}" y1="${y - 5}" x2="${x + chars * CW}" y2="${y - 5}" stroke="${C.delInk}" stroke-width="3"/>` : '');
  let b = '';
  const rowsY = [118, 262, 406];
  const labels = [
    ['Line-by-line', 'Marks the whole line'],
    ['Word-level', 'Marks changed words'],
    ['Character-level', 'Marks changed characters'],
  ];
  labels.forEach(([t, s], i) => {
    const y = rowsY[i];
    b += `<rect x="24" y="${y - 70}" width="1152" height="130" rx="18" fill="#fff" stroke="${C.border}" stroke-width="2"/>`;
    b += `<text x="52" y="${y - 22}" font-family="${SANS}" font-size="26" font-weight="700" fill="${C.ink}">${t}</text>`;
    b += `<text x="52" y="${y + 12}" font-family="${SANS}" font-size="17" fill="${C.muted}">${s}</text>`;
  });
  // Row 1: whole line
  const s1 = 'The website is simple and fast.';
  const s2 = 'The website is clean and fast.';
  const x1 = 330, x2 = 740;
  b += `<rect x="${x1 - 14}" y="${rowsY[0] - 32}" width="${s1.length * CW + 28}" height="44" rx="10" fill="#fdeceb"/>`;
  b += `<rect x="${x2 - 14}" y="${rowsY[0] - 32}" width="${s2.length * CW + 28}" height="44" rx="10" fill="#e7f7ed"/>`;
  b += mono(x1, rowsY[0] - 2, s1) + mono(x2, rowsY[0] - 2, s2);
  // Row 2: word-level
  b += hi(x1 + 15 * CW, rowsY[1] - 2, 6, C.delBg, true) + hi(x2 + 15 * CW, rowsY[1] - 2, 5, C.addBg, false);
  b += mono(x1, rowsY[1] - 2, s1) + mono(x2, rowsY[1] - 2, s2);
  // Row 3: character-level
  const c1 = 'The colour is blue.';
  const c2 = 'The color is blue.';
  b += hi(x1 + 8 * CW, rowsY[2] - 2, 1, C.delBg, true);
  b += mono(x1, rowsY[2] - 2, c1) + mono(x2, rowsY[2] - 2, c2);
  // column captions
  b += `<text x="${x1}" y="${rowsY[0] - 52}" font-family="${SANS}" font-size="15" fill="${C.muted}" letter-spacing="1">ORIGINAL</text>`;
  b += `<text x="${x2}" y="${rowsY[0] - 52}" font-family="${SANS}" font-size="15" fill="${C.muted}" letter-spacing="1">UPDATED</text>`;
  return svgWrap(1200, 520, b, 'Line, word and character comparison', 'Three rows show the same kind of change highlighted at line level, word level (simple becomes clean) and character level (the letter u removed from colour).');
}

/* ---------- Diagram: workflow ---------- */
function workflowDiagram() {
  const steps = [
    ['1', 'Paste original', 'doc'],
    ['2', 'Paste updated', 'doc2'],
    ['3', 'Click Compare', 'btn'],
    ['4', 'Review changes', 'diff'],
  ];
  const cw = 250, gap = 50, x0 = 50, y = 60, h = 280;
  let b = '';
  steps.forEach(([n, label, icon], i) => {
    const x = x0 + i * (cw + gap);
    const cx = x + cw / 2;
    b += `<rect x="${x}" y="${y}" width="${cw}" height="${h}" rx="22" fill="#fff" stroke="${C.border}" stroke-width="3"/>`;
    b += `<circle cx="${x + 38}" cy="${y + 38}" r="20" fill="${C.accent}"/><text x="${x + 38}" y="${y + 46}" text-anchor="middle" font-family="${SANS}" font-size="22" font-weight="700" fill="#fff">${n}</text>`;
    // icon area
    const iy = y + 96;
    if (icon === 'doc' || icon === 'doc2') {
      b += `<rect x="${cx - 55}" y="${iy}" width="110" height="100" rx="12" fill="${C.accentSoft}" stroke="${C.border}" stroke-width="2"/>`;
      b += bar(cx - 38, iy + 20, 76, 'plain', 10) + bar(cx - 38, iy + 42, 56, 'plain', 10) + bar(cx - 38, iy + 64, icon === 'doc' ? 66 : 70, icon === 'doc' ? 'plain' : 'add', 10);
    } else if (icon === 'btn') {
      b += `<rect x="${cx - 70}" y="${iy + 22}" width="140" height="52" rx="14" fill="${C.accent}"/>`;
      b += `<text x="${cx}" y="${iy + 55}" text-anchor="middle" font-family="${SANS}" font-size="20" font-weight="700" fill="#fff">Compare</text>`;
    } else {
      b += `<rect x="${cx - 70}" y="${iy}" width="140" height="100" rx="12" fill="#fff" stroke="${C.border}" stroke-width="2"/>`;
      b += `<rect x="${cx - 62}" y="${iy + 14}" width="124" height="24" rx="8" fill="#fdeceb"/>` + bar(cx - 52, iy + 20, 80, 'del', 12);
      b += `<rect x="${cx - 62}" y="${iy + 46}" width="124" height="24" rx="8" fill="#e7f7ed"/>` + bar(cx - 52, iy + 52, 92, 'add', 12);
      b += bar(cx - 52, iy + 80, 70, 'plain', 10);
    }
    b += `<text x="${cx}" y="${y + h - 28}" text-anchor="middle" font-family="${SANS}" font-size="23" font-weight="600" fill="${C.ink}">${label}</text>`;
    if (i < steps.length - 1) {
      const ax = x + cw + 8;
      b += `<path d="M${ax} ${y + h / 2}h${gap - 16}m0 0-9-9m9 9-9 9" fill="none" stroke="${C.accent}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  });
  return svgWrap(1200, 400, b, 'Four steps to compare two texts', 'A four-step workflow: paste the original text, paste the updated text, click Compare, then review the highlighted changes.');
}

/* ---------- Default social image (rendered to PNG) ---------- */
function ogDefault() {
  let b = '';
  b += `<circle cx="1080" cy="120" r="200" fill="${C.accentSoft}" opacity=".7"/><circle cx="100" cy="560" r="170" fill="${C.accentSoft}" opacity=".7"/>`;
  b += `<g transform="translate(110 150) scale(3.2)"><rect x="1" y="1" width="30" height="30" rx="8" fill="${C.accent}"/><rect x="6.5" y="8" width="8" height="2.6" rx="1.3" fill="#fff"/><rect x="6.5" y="13.5" width="8" height="2.6" rx="1.3" fill="#fff" opacity=".6"/><rect x="6.5" y="19" width="8" height="2.6" rx="1.3" fill="#fff" opacity=".6"/><rect x="17.5" y="8" width="8" height="2.6" rx="1.3" fill="#fff" opacity=".6"/><rect x="17.5" y="13.5" width="8" height="2.6" rx="1.3" fill="#86efac"/><rect x="17.5" y="19" width="8" height="2.6" rx="1.3" fill="#fff" opacity=".6"/></g>`;
  b += `<text x="110" y="370" font-family="${SANS}" font-size="84" font-weight="800" fill="${C.ink}" letter-spacing="-2">Compare Text</text>`;
  b += `<text x="110" y="440" font-family="${SANS}" font-size="38" fill="#5a6376">Free online text and code comparison tool</text>`;
  b += `<text x="110" y="500" font-family="${SANS}" font-size="28" fill="${C.accent}" font-weight="600">Find added, removed and changed text instantly</text>`;
  b += `<rect x="760" y="300" width="330" height="40" rx="12" fill="#fdeceb"/>` + bar(784, 312, 220, 'del') + `<rect x="760" y="352" width="330" height="40" rx="12" fill="#e7f7ed"/>` + bar(784, 364, 250, 'add') + bar(784, 416, 200, 'plain') + bar(784, 450, 150, 'plain');
  return svgWrap(1200, 630, b, 'Compare Text', 'Compare Text: free online text comparison tool');
}

const out = (p, s) => { writeFileSync(p, s); console.log('wrote', p); };
out('public/images/blog/compare-two-text-files-online.svg', featured1());
out('public/images/blog/find-differences-between-two-texts.svg', featured2());
out('public/images/blog/comparison-methods.svg', methodsDiagram());
out('public/images/blog/text-comparison-workflow.svg', workflowDiagram());
out('scripts/og-src/og-default.svg', ogDefault());
