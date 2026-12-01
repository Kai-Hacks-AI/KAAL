// Generates rigid-verification.svg. Colours and type families are read from the
// @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Geometry and type sizes are in a 400 x 302 grid (proportions, not a required
// resolution): two columns (x 25, 220), three rows (tops 20, 112, 204), ordinary
// boxes 155 x 52, Test Case 155 x 144 spanning two rows, gaps of 40.
// Usage: node rigid-verification.mjs <path-to-khai-cvi-package> > rigid-verification.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node rigid-verification.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), body = stack(f.body), mono = stack(f.mono);

const OUT = 3.25;                                  // output pixels per grid unit
const V = { w: 400, h: 302 };
const L = 25, Rx = 220, BW = 155, BH = 52, rows = [20, 112, 204];
const TC = { x: L, y: rows[0], w: BW, h: 144 };
const boxes = { intent: [Rx, rows[0]], req: [Rx, rows[1]], arch: [Rx, rows[2]], defect: [L, rows[2]] };

const text = (x, y, s, fam, size, fill, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-size="${size}" ${extra} fill="${fill}">${s}</text>`;
const card = ([x, y], name, tag) => `
  <rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="2" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${text(x + BW / 2, y + 17, tag, mono, 8.5, c['ink-soft'], 'letter-spacing="1"')}
  ${text(x + BW / 2, y + 36, name, display, 16, c.ink, `font-weight="${t['font-weight']['display-min']}"`)}`;
const struct = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-struct)"/>`;
const verify = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.marsh}" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#a-verify)"/>`;
const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
const cx = Rx + BW / 2, tcx = L + BW / 2;

// Legend: both entries centred as one group (sample + gap + label, entry gap, sample + gap + label).
const SAMPLE = 20, GAP = 6, ENTRY_GAP = 24, LS = 11, ly = 290;
const entries = [['Structure: traces', 'struct'], ['Assurance: tests and reviews', 'verify']];
const approx = (s) => s.length * LS * 0.445;       // Source Serif 4 average advance, measured from the package font (0.437 to 0.454 em)
const widths = entries.map(([s]) => SAMPLE + GAP + approx(s));
let x = (V.w - (widths[0] + ENTRY_GAP + widths[1])) / 2;
const legend = entries.map(([s, k], i) => {
  const sample = (k === 'struct' ? struct : verify)(+x.toFixed(2), ly - 3.5, +(x + SAMPLE).toFixed(2), ly - 3.5);
  const label = `<text x="${(x + SAMPLE + GAP).toFixed(2)}" y="${ly}" font-family="${body}" font-size="${LS}" fill="${c['ink-soft']}">${s}</text>`;
  x += widths[i] + ENTRY_GAP;
  return sample + label;
}).join('\n  ');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${V.w} ${V.h}" width="${V.w * OUT}" height="${V.h * OUT}" role="img" aria-labelledby="t d">
  <title id="t">RIGID assurance model</title>
  <desc id="d">Testing and Review verify and validate Intent, Requirements, Architecture and Defect. Shared targets do not make verification and validation equivalent or exhaustive. Requirements trace to Intent, Architecture traces to Requirements, and Architecture traces to Defect.</desc>
  <defs>${mk('a-verify', c.marsh)}${mk('a-struct', c.sea)}</defs>
  <rect width="${V.w}" height="${V.h}" fill="${c.paper}"/>
  <rect x="${TC.x}" y="${TC.y}" width="${TC.w}" height="${TC.h}" rx="2" fill="${c.brick}" stroke="${c.brick}" stroke-width="1"/>
  ${text(tcx, 56, 'VERIFY AND VALIDATE', mono, 9, c.paper, 'letter-spacing="1"')}
  ${[['Testing', 82], ['&amp;', 104], ['Review', 126]].map(([w, y]) => text(tcx, y, w, display, 20, c.paper, `font-weight="${t['font-weight']['display-min']}"`)).join('\n  ')}
  ${card(boxes.intent, 'Intent', 'WHY')}
  ${card(boxes.req, 'Requirements', 'WHAT')}
  ${card(boxes.arch, 'Architecture', 'WHERE')}
  ${card(boxes.defect, 'Defect', 'WHAT NOT')}
  ${verify(L + BW, rows[0] + BH / 2, Rx, rows[0] + BH / 2)}
  ${verify(L + BW, rows[1] + BH / 2, Rx, rows[1] + BH / 2)}
  ${verify(L + BW, TC.y + TC.h, Rx, rows[2])}
  ${verify(tcx, TC.y + TC.h, tcx, rows[2])}
  ${struct(cx, rows[1], cx, rows[0] + BH)}
  ${struct(cx, rows[2], cx, rows[1] + BH)}
  ${struct(Rx, rows[2] + BH / 2, L + BW, rows[2] + BH / 2)}
  <line x1="25" y1="269" x2="375" y2="269" stroke="${c.rule}" stroke-width="1"/>
  ${legend}
</svg>
`;
process.stdout.write(svg);
