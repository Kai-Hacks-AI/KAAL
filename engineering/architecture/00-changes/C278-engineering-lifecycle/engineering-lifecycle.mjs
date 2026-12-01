// Generates engineering-lifecycle.svg. Colours and type families are read from the
// @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node engineering-lifecycle.mjs <path-to-khai-cvi-package> > engineering-lifecycle.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node engineering-lifecycle.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), body = stack(f.body), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

// One grid: elements 110 x 56 on one row; every gap between row elements is 84; gates are 40 wide diamonds.
const BW = 110, BH = 56, GAP = 84, PAD = 14, GATE = 40;
const L = 30, CTOP = 30, CBOT = 262, ROW = 158;          // ROW = centre line of the main flow
const x = {}; let cur = L + PAD;
for (const k of ['plan', 'do', 'check']) { x[k] = cur; cur += BW + GAP; }
x.act = cur;                                              // after check: GAP leaves the container gap and gate 2
const cxo = (k) => x[k] + BW / 2;
const g1 = x.plan + BW + GAP / 2, g2 = x.check + BW + GAP / 2;
const devW = x.check + BW + PAD - L, lrnX = x.act - PAD, lrnW = BW + 2 * PAD;
const VB = { w: lrnX + lrnW + L, h: 306 };
const top = ROW - BH / 2, bot = ROW + BH / 2;

const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
const txt = (px, py, s, fam, size, fill, extra = '') => `<text x="${px}" y="${py}" text-anchor="middle" font-family="${fam}" font-size="${size}" ${extra} fill="${fill}">${s}</text>`;
const container = (px, w) => `<rect x="${px}" y="${CTOP}" width="${w}" height="${CBOT - CTOP}" rx="3" fill="${c.paper}" stroke="${c.sea}" stroke-width="1.5"/>`;
const box = (k, name) => `<rect x="${x[k]}" y="${top}" width="${BW}" height="${BH}" rx="2" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${txt(cxo(k), ROW + 6, name, display, 20, c.ink, `font-weight="${W}"`)}`;
const gate = (gx) => `<path d="M${gx - GATE / 2},${ROW} L${gx},${ROW - GATE / 2} L${gx + GATE / 2},${ROW} L${gx},${ROW + GATE / 2} Z" fill="${c.brick}"/>`;
const flow = (x1, x2) => `<line x1="${x1}" y1="${ROW}" x2="${x2}" y2="${ROW}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-struct)"/>`;
const fb = (d) => `<path d="${d}" fill="none" stroke="${c.marsh}" stroke-width="1.5" stroke-linejoin="round" marker-end="url(#a-fb)"/>`;
const halo = `stroke="${c.paper}" stroke-width="4" paint-order="stroke"`;
const lab = (px, py, s) => txt(px, py, s, mono, 8.5, c['ink-soft'], `letter-spacing="1" ${halo}`);
const rel = (px, py, s) => txt(px, py, s, body, 11.5, c['ink-soft'], 'font-style="italic"');

const LOW = 232, HIGH = 96, R = 8;                        // feedback lanes below and above the main flow
const refine = `M${g1},${ROW + GATE / 2} V${LOW - R} Q${g1},${LOW} ${g1 - R},${LOW} H${cxo('plan') + R} Q${cxo('plan')},${LOW} ${cxo('plan')},${LOW - R} V${bot}`;
const correct = `M${cxo('check')},${bot} V${LOW - R} Q${cxo('check')},${LOW} ${cxo('check') - R},${LOW} H${cxo('do') + R} Q${cxo('do')},${LOW} ${cxo('do')},${LOW - R} V${bot}`;
const amend = `M${g2},${ROW - GATE / 2} V${HIGH + R} Q${g2},${HIGH} ${g2 - R},${HIGH} H${cxo('plan') + R} Q${cxo('plan')},${HIGH} ${cxo('plan')},${HIGH + R} V${top}`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">Engineering lifecycle and RUBICON</title>
  <desc id="d">Developing holds Plan, Do and Check. Learning holds Act. Flow runs Plan, a validation gate, Do, Check, a second validation gate, Act. Refine leads from the first gate back to Plan, Correct from Check back to Do, and Amend from the second gate back to Plan. Verification happens in Check. A dashed boundary, RUBICON, separates Developing from Learning at the second gate.</desc>
  <defs>${mk('a-struct', c.sea)}${mk('a-fb', c.marsh)}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${container(L, devW)}
  ${container(lrnX, lrnW)}
  ${txt(L + devW / 2, CTOP + 24, 'Developing', display, 17, c.ink, `font-weight="${W}"`)}
  ${txt(lrnX + lrnW / 2, CTOP + 24, 'Learning', display, 17, c.ink, `font-weight="${W}"`)}
  <line x1="${g2}" y1="${CTOP}" x2="${g2}" y2="${HIGH}" stroke="${c.brick}" stroke-width="1.5" stroke-dasharray="5 4"/>
  <line x1="${g2}" y1="${ROW + GATE / 2}" x2="${g2}" y2="${CBOT + 8}" stroke="${c.brick}" stroke-width="1.5" stroke-dasharray="5 4"/>
  ${box('plan', 'Plan')}${box('do', 'Do')}${box('check', 'Check')}${box('act', 'Act')}
  ${flow(x.plan + BW, g1 - GATE / 2)}${flow(g1 + GATE / 2, x.do)}${flow(x.do + BW, x.check)}${flow(x.check + BW, g2 - GATE / 2)}${flow(g2 + GATE / 2, x.act)}
  ${gate(g1)}${gate(g2)}
  ${fb(refine)}${fb(correct)}${fb(amend)}
  ${lab(g1, top - 8, 'VALIDATE')}
  ${lab(cxo('check'), top - 8, 'VERIFY')}
  ${lab(g2, bot + 12, 'VALIDATE')}
  ${rel((g1 + cxo('plan')) / 2, LOW - 7, 'refine')}
  ${rel((cxo('do') + cxo('check')) / 2, LOW - 7, 'correct')}
  ${rel(cxo('do'), HIGH + 16, 'amend')}
  ${txt(g2, CBOT + 30, 'RUBICON', mono, 10, c.brick, 'letter-spacing="2"')}
</svg>
`;
process.stdout.write(svg);
