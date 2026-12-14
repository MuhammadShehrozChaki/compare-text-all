// Generates the original SVG illustrations used by the blog posts.
// Run: node scripts/generate-images.mjs
// It writes each image to public/images/blog and a copy of the featured ones to scripts/og-src.
// The social-share PNGs in public/images/og are then rendered from scripts/og-src at 1200x630, for example:
//   chrome --headless --hide-scrollbars --window-size=1200,630 --screenshot=out.png file:///.../scripts/og-src/<name>.svg
// (or scripts/render-og.py, which needs Playwright). public/images/og/og-default.png is the logo lockup and is not generated here.
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const C = {
  ink: '#1c2130', muted: '#8b93a7', line: '#dfe3f3', border: '#d4d8ee', accent: '#5156d6', accentSoft: '#eef0ff',
  add: '#a6e3bb', addInk: '#1a9a4c', del: '#f6b4b0', delInk: '#d8473c',
};
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
const wrap = (w, h, title, desc, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d"><title id="t">${title}</title><desc id="d">${desc}</desc><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>\n`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const bar = (x, y, w, h = 14, fill = C.line) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`;

/* 1. Contract clause: two sheets, one number changed */
function twoVersions() {
  const sheet = (x, y, rot, label, num, kind) => {
    const hi = kind === 'del' ? C.del : C.add;
    const ink = kind === 'del' ? C.delInk : C.addInk;
    let g = `<g transform="rotate(${rot} ${x + 210} ${y + 240})">`;
    g += `<rect x="${x + 10}" y="${y + 14}" width="420" height="470" rx="20" fill="#dfe2f8"/>`;
    g += `<rect x="${x}" y="${y}" width="420" height="470" rx="20" fill="#fff" stroke="${C.border}" stroke-width="3"/>`;
    g += `<rect x="${x + 30}" y="${y + 30}" width="118" height="34" rx="17" fill="${C.accent}"/><text x="${x + 89}" y="${y + 54}" text-anchor="middle" font-family="${SANS}" font-size="19" font-weight="700" fill="#fff">${label}</text>`;
    g += `<text x="${x + 30}" y="${y + 128}" font-family="${SANS}" font-size="25" font-weight="600" fill="${C.ink}">Payment is due within</text>`;
    // the changed number
    g += `<rect x="${x + 30}" y="${y + 146}" width="${num.length * 21 + 24}" height="46" rx="12" fill="${hi}"/>`;
    g += `<text x="${x + 42}" y="${y + 180}" font-family="${SANS}" font-size="32" font-weight="800" fill="${ink}">${num}</text>`;
    if (kind === 'del') g += `<line x1="${x + 38}" y1="${y + 170}" x2="${x + 30 + num.length * 21 + 16}" y2="${y + 170}" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`;
    g += `<text x="${x + 30 + num.length * 21 + 40}" y="${y + 180}" font-family="${SANS}" font-size="25" font-weight="600" fill="${C.ink}">days</text>`;
    [[236, 330], [276, 270], [316, 300], [356, 210], [396, 280]].forEach(([dy, w]) => (g += bar(x + 30, y + dy, w, 14)));
    g += `</g>`;
    return g;
  };
  let b = `<rect width="1200" height="630" fill="${C.accentSoft}"/><circle cx="1130" cy="560" r="160" fill="#e0e3fb"/><circle cx="60" cy="60" r="120" fill="#e0e3fb"/>`;
  b += sheet(120, 70, -3.5, 'Version 1', '30', 'del');
  b += sheet(660, 70, 3.5, 'Version 2', '45', 'add');
  b += `<circle cx="600" cy="300" r="46" fill="${C.accent}"/><path d="M580 290h38m0 0-10-10m10 10-10 10" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M620 312h-38m0 0 10-10m-10 10 10 10" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`;
  return wrap(1200, 630, 'Two versions, one changed number', 'Two paper sheets. On version 1 the number 30 in "Payment is due within 30 days" is struck through in red. On version 2 the number 45 is highlighted in green.', b);
}

/* 2. Result panel for the contract example */
function contractResult() {
  const CW = 9.9;
  const mono = (x, y, t, size = 18) => `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" fill="${C.ink}" xml:space="preserve">${esc(t)}</text>`;
  const hl = (x, y, n, col) => `<rect x="${x - 3}" y="${y - 22}" width="${n * CW + 6}" height="32" rx="7" fill="${col}"/>`;
  let b = `<rect width="1200" height="440" fill="#f6f7fd"/>`;
  const col = (x, title) => {
    b += `<rect x="${x}" y="30" width="540" height="330" rx="20" fill="#fff" stroke="${C.border}" stroke-width="3"/>`;
    b += `<text x="${x + 28}" y="72" font-family="${SANS}" font-size="17" font-weight="700" fill="${C.muted}" letter-spacing="1.5">${title}</text>`;
  };
  col(40, 'ORIGINAL TEXT');
  col(620, 'CHANGED TEXT');
  const rows = [
    { y: 130, l: ['Payment is due within ', '30', ' days.'], r: ['Payment is due within ', '45', ' days.'], chg: true },
    { y: 190, l: ['A late fee of 2% applies after that.'], r: ['A late fee of 2% applies after that.'] },
    { y: 250, l: ['The contract runs for 12 months.'], r: ['The contract runs for 12 months.'] },
    { y: 310, l: ['Cancel with written notice.'], r: ['Cancel with ', '30 days ', 'written notice.'], chg2: true },
  ];
  rows.forEach((r, i) => {
    if (r.chg || r.chg2) {
      b += `<rect x="52" y="${r.y - 30}" width="516" height="46" rx="10" fill="#fdeceb"/><rect x="632" y="${r.y - 30}" width="516" height="46" rx="10" fill="#e7f7ed"/>`;
    }
    // left
    let x = 70;
    r.l.forEach((t, k) => {
      if (r.chg && k === 1) b += hl(x, r.y, t.length, C.del);
      b += mono(x, r.y, t);
      x += t.length * CW;
    });
    x = 650;
    r.r.forEach((t, k) => {
      if ((r.chg && k === 1) || (r.chg2 && k === 1)) b += hl(x, r.y, t.trimEnd().length, C.add);
      b += mono(x, r.y, t);
      x += t.length * CW;
    });
  });
  // summary chips
  const chip = (x, w, t, f, ink) => `<rect x="${x}" y="382" width="${w}" height="38" rx="19" fill="${f}"/><text x="${x + w / 2}" y="407" text-anchor="middle" font-family="${SANS}" font-size="19" font-weight="700" fill="${ink}">${t}</text>`;
  b += chip(40, 180, '2 lines changed', C.accent, '#fff');
  b += chip(232, 190, '2 lines unchanged', '#e3e6f7', C.ink);
  b += chip(434, 160, '1 word removed', '#fdeceb', C.delInk);
  b += chip(606, 150, '3 words added', '#e7f7ed', C.addInk);
  return wrap(1200, 440, 'What the comparison found', 'A side-by-side result. In the first line the number 30 changes to 45. In the last line the words 30 days are added to the cancellation notice. Two lines are unchanged.', b);
}

/* 3. Lookalike characters: paypal vs paypal with a Cyrillic a */
function lookalike() {
  let b = `<rect width="1200" height="630" fill="#f6f7fd"/><circle cx="1110" cy="80" r="150" fill="#eceefc"/><circle cx="80" cy="580" r="130" fill="#eceefc"/>`;
  const word = (y, label, cyr) => {
    const x0 = 240, cw = 118;
    b += `<rect x="150" y="${y}" width="900" height="170" rx="28" fill="#fff" stroke="${C.border}" stroke-width="3"/>`;
    b += `<text x="190" y="${y + 40}" font-family="${SANS}" font-size="19" font-weight="700" fill="${C.muted}" letter-spacing="1.5">${label}</text>`;
    const chars = cyr ? ['p', 'а', 'y', 'p', 'a', 'l'] : ['p', 'a', 'y', 'p', 'a', 'l'];
    chars.forEach((c, i) => {
      const x = x0 + 40 + i * cw;
      if (cyr && i === 1) b += `<rect x="${x - 10}" y="${y + 52}" width="${cw - 14}" height="100" rx="18" fill="${C.del}"/>`;
      b += `<text x="${x + 44}" y="${y + 128}" text-anchor="middle" font-family="${MONO}" font-size="98" font-weight="600" fill="${cyr && i === 1 ? C.delInk : C.ink}">${c}</text>`;
    });
  };
  word(90, 'ORIGINAL', false);
  word(300, 'CHANGED', true);
  // callout
  b += `<circle cx="${240 + 40 + 118 + 34}" cy="${300 + 102}" r="64" fill="none" stroke="${C.delInk}" stroke-width="5"/>`;
  b += `<rect x="640" y="500" width="410" height="84" rx="20" fill="${C.ink}"/>`;
  b += `<text x="845" y="533" text-anchor="middle" font-family="${SANS}" font-size="22" font-weight="700" fill="#fff">Looks identical</text><text x="845" y="564" text-anchor="middle" font-family="${SANS}" font-size="22" fill="#ff9a92">Different character</text>`;
  b += `<text x="150" y="540" font-family="${MONO}" font-size="24" fill="${C.ink}">Latin a  = U+0061</text><text x="150" y="576" font-family="${MONO}" font-size="24" fill="${C.delInk}">Cyrillic а = U+0430</text>`;
  return wrap(1200, 630, 'A lookalike letter inside paypal', 'The word paypal written twice. In the second copy the first a is a Cyrillic letter that looks the same as the Latin a. It is highlighted in red and labelled as a different character.', b);
}

/* 4. Hidden differences and what hides them */
function hidden() {
  const cards = [
    ['It’s vs It\'s', 'curly or straight apostrophe', 'Nothing hides it', '#fdeceb', C.delInk],
    ['pаypal vs paypal', 'Cyrillic or Latin a', 'Nothing hides it', '#fdeceb', C.delInk],
    ['a␣␣b vs a␣b', 'two spaces or one', 'Ignore whitespace', '#fff4dc', '#a86b00'],
    ['Hello vs hello', 'capital or small letter', 'Ignore capitalization', '#fff4dc', '#a86b00'],
  ];
  let b = `<rect width="1200" height="520" fill="#f6f7fd"/>`;
  b += `<text x="40" y="58" font-family="${SANS}" font-size="30" font-weight="800" fill="${C.ink}">Seven small differences, all flagged by default</text>`;
  b += `<text x="40" y="92" font-family="${SANS}" font-size="20" fill="${C.muted}">Four of them shown here. A setting can hide some, so turn options on only on purpose.</text>`;
  cards.forEach(([t, s, hide, bg, ink], i) => {
    const x = 40 + i * 286, w = 262;
    b += `<rect x="${x}" y="130" width="${w}" height="340" rx="24" fill="#fff" stroke="${C.border}" stroke-width="3"/>`;
    b += `<text x="${x + w / 2}" y="206" text-anchor="middle" font-family="${MONO}" font-size="${t.length > 16 ? 21 : 24}" font-weight="700" fill="${C.ink}">${esc(t)}</text>`;
    b += `<text x="${x + w / 2}" y="244" text-anchor="middle" font-family="${SANS}" font-size="19" fill="${C.muted}">${esc(s)}</text>`;
    b += `<rect x="${x + 28}" y="288" width="${w - 56}" height="46" rx="23" fill="${C.accent}"/><text x="${x + w / 2}" y="319" text-anchor="middle" font-family="${SANS}" font-size="20" font-weight="700" fill="#fff">Flagged</text>`;
    b += `<text x="${x + w / 2}" y="372" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="700" fill="${C.muted}" letter-spacing="1.2">HIDDEN BY</text>`;
    b += `<rect x="${x + 18}" y="388" width="${w - 36}" height="48" rx="14" fill="${bg}"/><text x="${x + w / 2}" y="419" text-anchor="middle" font-family="${SANS}" font-size="19" font-weight="700" fill="${ink}">${hide}</text>`;
  });
  return wrap(1200, 520, 'Hidden differences and what hides them', 'Four cards: a curly versus straight apostrophe, a Cyrillic versus Latin a, two spaces versus one, and a capital versus small letter. All are flagged by default. The first two cannot be hidden by any option, the third is hidden by Ignore whitespace and the fourth by Ignore capitalization.', b);
}

/* 5-7. Images for the three newer posts */
function python() {
  const x0 = 130, y0 = 70, w = 940, h = 490;
  let b = `<rect x="0" y="0" width="1200" height="630" fill="${C.accentSoft}"/>`;
  b += `<rect x="${x0 + 10}" y="${y0 + 14}" width="${w}" height="${h}" rx="26" fill="#d9dcf6"/>`;
  b += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="26" fill="${C.ink}"/>`;
  b += `<rect x="${x0}" y="${y0}" width="${w}" height="56" rx="26" fill="#252b3d"/><rect x="${x0}" y="${y0 + 30}" width="${w}" height="26" fill="#252b3d"/>`;
  [0, 1, 2].forEach((i) => (b += `<circle cx="${x0 + 34 + i * 26}" cy="${y0 + 28}" r="8" fill="${['#ff6159', '#ffbd2e', '#28c93f'][i]}"/>`));
  b += `<text x="${x0 + w / 2}" y="${y0 + 36}" text-anchor="middle" font-family="${SANS}" font-size="20" fill="#8b93a7">total.py</text>`;
  const lines = [
    [0, [['def ', '#a5a8ff'], ['total', '#f4d58d'], ['(prices):', '#e7e9f5']]],
    [1, [['result = ', '#e7e9f5'], ['0', '#ffb38a']]],
    [1, [['for ', '#a5a8ff'], ['p ', '#e7e9f5'], ['in ', '#a5a8ff'], ['prices:', '#e7e9f5']]],
    [2, [['result += p', '#e7e9f5']]],
    [3, [['return ', '#a5a8ff'], ['result', '#e7e9f5']], true],
  ];
  const cw = 19.6, lh = 62, top = y0 + 76;
  lines.forEach(([ind, parts, bad], i) => {
    const y = top + i * lh;
    if (bad) b += `<rect x="${x0 + 14}" y="${y - 6}" width="${w - 28}" height="${lh - 8}" rx="12" fill="#4a2230"/><rect x="${x0 + 14}" y="${y - 6}" width="8" height="${lh - 8}" rx="4" fill="#ff6b61"/>`;
    b += `<text x="${x0 + 60}" y="${y + 34}" font-family="${MONO}" font-size="26" fill="#5b6380" text-anchor="end">${i + 1}</text>`;
    let spans = '';
    parts.forEach(([t, c]) => (spans += `<tspan fill="${c}">${esc(t)}</tspan>`));
    b += `<text x="${x0 + 96 + ind * 4 * cw}" y="${y + 34}" xml:space="preserve" font-family="${MONO}" font-size="30" font-weight="500">${spans}</text>`;
  });
  b += `<rect x="${x0 + 600}" y="${top + 4 * lh + 2}" width="270" height="40" rx="20" fill="#ff6b61"/><text x="${x0 + 735}" y="${top + 4 * lh + 29}" text-anchor="middle" font-family="${SANS}" font-size="20" font-weight="700" fill="#fff">one level too deep</text>`;
  return wrap(1200, 630, 'Comparing Python code', 'A dark code editor with a short Python function. The last line, return result, is indented one level further than it should be, and is highlighted in red.', b);
}

function letters() {
  const text = 'Hello World';
  const tile = 78, gap = 14;
  const total = text.length * tile + (text.length - 1) * gap;
  let x = (1200 - total) / 2;
  let b = `<circle cx="1110" cy="90" r="150" fill="${C.accentSoft}" opacity=".7"/><circle cx="90" cy="560" r="130" fill="${C.accentSoft}" opacity=".7"/>`;
  b += `<text x="600" y="120" text-anchor="middle" font-family="${SANS}" font-size="30" font-weight="600" fill="${C.muted}" letter-spacing="1">CAPITAL OR SMALL?</text>`;
  for (const ch of text) {
    if (ch === ' ') { x += tile + gap; continue; }
    const cap = ch === ch.toUpperCase();
    b += `<rect x="${x}" y="${cap ? 168 : 190}" width="${tile}" height="${cap ? 118 : 96}" rx="16" fill="${cap ? C.accent : C.accentSoft}" stroke="${cap ? C.accent : '#d4d8ee'}" stroke-width="3"/>`;
    b += `<text x="${x + tile / 2}" y="${cap ? 248 : 258}" text-anchor="middle" font-family="${SANS}" font-size="${cap ? 62 : 54}" font-weight="700" fill="${cap ? '#fff' : C.ink}">${ch}</text>`;
    x += tile + gap;
  }
  const card = (cx, num, label, fill, ink, sub) =>
    `<rect x="${cx - 190}" y="360" width="380" height="190" rx="28" fill="${fill}"/><text x="${cx}" y="470" text-anchor="middle" font-family="${SANS}" font-size="110" font-weight="800" fill="${ink}">${num}</text><text x="${cx}" y="520" text-anchor="middle" font-family="${SANS}" font-size="26" font-weight="600" fill="${sub}">${label}</text>`;
  b += card(380, '2', 'capital letters', C.accent, '#fff', '#dcdeff');
  b += card(820, '8', 'small letters', C.accentSoft, C.ink, C.muted);
  return wrap(1200, 630, 'Counting capital and small letters', 'The words Hello World drawn as letter tiles. The two capital letters, H and W, are tall purple tiles and the eight small letters are shorter pale tiles. Below, two cards show 2 capital letters and 8 small letters.', b);
}

function chars() {
  let b = `<rect width="1200" height="630" fill="#f6f7fd"/>`;
  b += `<rect x="90" y="150" width="300" height="330" rx="34" fill="#fff" stroke="#d4d8ee" stroke-width="3"/>`;
  const person = (cx, cy, r, col) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/><path d="M${cx - r * 1.5} ${cy + r * 3.1}c0-${r * 1.9} ${r * 0.7}-${r * 1.7} ${r * 1.5}-${r * 1.7}s${r * 1.5} -${r * 0.2} ${r * 1.5} ${r * 1.7}z" fill="${col}"/>`;
  b += person(190, 290, 30, '#5156d6') + person(290, 290, 30, '#e0719a') + person(240, 340, 22, '#f2b64a');
  b += `<text x="240" y="440" text-anchor="middle" font-family="${SANS}" font-size="26" font-weight="600" fill="${C.muted}">one family emoji</text>`;
  const rows = [['As you see it', 1, '#5156d6'], ['Code points', 5, '#7a7fe3'], ['JavaScript length', 8, '#a3a7f0'], ['UTF-8 bytes', 18, '#cdd0f8']];
  const bx = 470, unit = 33;
  rows.forEach(([label, n, c], i) => {
    const y = 150 + i * 90;
    b += `<text x="${bx}" y="${y + 20}" font-family="${SANS}" font-size="24" font-weight="600" fill="${C.ink}">${label}</text>`;
    const w = Math.max(unit, n * unit);
    b += `<rect x="${bx}" y="${y + 32}" width="${w}" height="34" rx="17" fill="${c}"/><text x="${bx + w + 16}" y="${y + 58}" font-family="${SANS}" font-size="30" font-weight="800" fill="${C.ink}">${n}</text>`;
  });
  return wrap(1200, 630, 'One emoji, four character counts', 'A family emoji drawn as three simple figures, next to four bars showing how many characters it is: 1 as you see it, 5 code points, 8 in JavaScript and 18 bytes in UTF-8.', b);
}

const featured = {
  'two-versions-one-clause': twoVersions(),
  'lookalike-characters': lookalike(),
  'compare-python-code-online': python(),
  'count-capital-and-small-letters': letters(),
  'count-characters-in-text': chars(),
};
const inline = { 'contract-diff-result': contractResult(), 'hidden-differences': hidden() };

mkdirSync(join(ROOT, 'scripts/og-src'), { recursive: true });
for (const [name, svg] of Object.entries(featured)) {
  writeFileSync(join(ROOT, 'public/images/blog', name + '.svg'), svg);
  writeFileSync(join(ROOT, 'scripts/og-src', name + '.svg'), svg);
  console.log('wrote', name);
}
for (const [name, svg] of Object.entries(inline)) {
  writeFileSync(join(ROOT, 'public/images/blog', name + '.svg'), svg);
  console.log('wrote', name);
}
