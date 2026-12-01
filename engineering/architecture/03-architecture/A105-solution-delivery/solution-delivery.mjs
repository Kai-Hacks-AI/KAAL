// Generates solution-delivery.svg. Colours and type families are read from the
// @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node solution-delivery.mjs <path-to-khai-cvi-package> > solution-delivery.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node solution-delivery.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

// Grid (user units). Two equal containers, two equal elements in each, one grid.
const VB = { w: 580, h: 462 };
const CY = 231, CX = VB.w / 2;
const CW = 220, CH = 212, CTOP = CY - CH / 2;       // container 220 x 212
const LX = 40, RX = VB.w - 40 - CW;                 // container lefts: 40 and 320
const BWD = 160, BHT = 56, PADX = (CW - BWD) / 2;   // element 160 x 56
const HEAD = 40, ROWGAP = 20;                       // header/footer band 40, gap between elements 20
const rowY = [CTOP + HEAD, CTOP + HEAD + BHT + ROWGAP];

const txt = (x, y, s, fam, size, fill, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-size="${size}" ${extra} fill="${fill}">${s}</text>`;
const container = (x) => `<rect x="${x}" y="${CTOP}" width="${CW}" height="${CH}" rx="3" fill="${c.paper}" stroke="${c.sea}" stroke-width="1.5"/>`;
const element = (x, y, tag, name) => `
  <rect x="${x}" y="${y}" width="${BWD}" height="${BHT}" rx="2" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${txt(x + BWD / 2, y + 20, tag, mono, 8.5, c['ink-soft'], 'letter-spacing="1"')}
  ${txt(x + BWD / 2, y + 40, name, display, 18, c.ink, `font-weight="${W}"`)}`;
const tag = (x, y, s) => txt(x + CW / 2, y, s, mono, 9, c['ink-soft'], 'letter-spacing="1.5"');
const name = (x, y, s) => txt(x + CW / 2, y, s, display, 17, c.ink, `font-weight="${W}"`);
const topY = CTOP + 24, botY = CTOP + CH - 14;

// Horizontal structure arrows: Solution N -> .kaal, Solution N+1 -> Engineering.
const arrow = (y) => `<line x1="${LX + PADX + BWD}" y1="${y}" x2="${RX + PADX}" y2="${y}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-struct)"/>`;
const marker = `<marker id="a-struct" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker>`;

// Broad curved arrows on one ellipse around the centre: counterclockwise cycle.
const RXE = 250, RYE = 190, TH = 38.4 * Math.PI / 180, BAND = 30, HEADW = 56, HEADL = 40;
const pt = (th, lower) => [CX + RXE * Math.cos(th), CY + (lower ? 1 : -1) * RYE * Math.sin(th)];
const f2 = (n) => +n.toFixed(2);
function band(th0, th1, lower) {                      // centreline from th0 to th1 (sampled), head at th1
  const N = 120, pts = [];
  for (let i = 0; i <= N; i++) pts.push(pt(th0 + (th1 - th0) * i / N, lower));
  const len = [0]; for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[N], stop = total - HEADL;
  const tang = (i) => { const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, N)]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const left = [], right = []; let k = 0;
  for (let i = 0; i <= N && len[i] <= stop; i++) { k = i; const [tx, ty] = tang(i), [x, y] = pts[i]; left.push([x - ty * BAND / 2, y + tx * BAND / 2]); right.push([x + ty * BAND / 2, y - tx * BAND / 2]); }
  const [tx, ty] = tang(k), [bx, by] = pts[k], tip = [bx + tx * HEADL, by + ty * HEADL];
  const poly = [...left, [bx - ty * HEADW / 2, by + tx * HEADW / 2], tip, [bx + ty * HEADW / 2, by - tx * HEADW / 2], ...right.reverse()];
  return `<path d="M${poly.map(([x, y]) => `${f2(x)},${f2(y)}`).join(' L')} Z" fill="${c.brick}"/>`;
}
const A = (a, b, sweep) => { const [x0, y0] = a, [x1, y1] = b; return `M${f2(x0)},${f2(y0)} A${RXE},${RYE} 0 0 ${sweep} ${f2(x1)},${f2(y1)}`; };
const thL = Math.PI - TH;
const upPts = [pt(TH, false), pt(thL, false)], loPts = [pt(thL, true), pt(TH, true)];
// Text paths run left to right so the type stands upright; the arrowhead sets the direction of the arrow.
const textPath = (id, label) => `<text font-family="${display}" font-size="16" font-weight="${W}" letter-spacing="1.5" fill="${c.paper}" text-anchor="middle" dy="5.5"><textPath href="#${id}" startOffset="50%">${label}</textPath></text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">Solution Architecture and Delivery Architecture</title>
  <desc id="d">Two equal containers. Solution Architecture, what is moved, holds Solution N (current) and Solution N+1 (candidate). Delivery Architecture, what is moving, holds the published .kaal and the prospective Engineering. Solution N leads to .kaal and Solution N+1 leads to Engineering. Delivery Architecture develops Solution Architecture along the upper curved arrow, and Solution Architecture enables Delivery Architecture along the lower curved arrow, a counterclockwise cycle.</desc>
  <defs>${marker}
    <path id="p-develops" d="${A(upPts[1], upPts[0], 1)}" fill="none"/>
    <path id="p-enables" d="${A(loPts[0], loPts[1], 0)}" fill="none"/>
  </defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${container(LX)}
  ${container(RX)}
  ${tag(LX, topY, 'WHAT IS MOVED')}
  ${name(LX, botY, 'Solution Architecture')}
  ${name(RX, topY + 2, 'Delivery Architecture')}
  ${tag(RX, botY - 2, 'WHAT IS MOVING')}
  ${element(LX + PADX, rowY[0], 'CURRENT', 'Solution N')}
  ${element(LX + PADX, rowY[1], 'CANDIDATE', 'Solution N+1')}
  ${element(RX + PADX, rowY[0], 'PUBLISHED', '.kaal')}
  ${element(RX + PADX, rowY[1], 'PROSPECTIVE', 'Engineering')}
  ${arrow(rowY[0] + BHT / 2)}
  ${arrow(rowY[1] + BHT / 2)}
  ${band(TH, thL, false)}
  ${band(thL, TH, true)}
  ${textPath('p-develops', 'develops')}
  ${textPath('p-enables', 'enables')}
</svg>
`;
process.stdout.write(svg);
