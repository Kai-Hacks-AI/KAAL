// Generates product-packages-engine-enforcement.svg. Colours and type families are read from the
// @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node product-packages-engine-enforcement.mjs <path-to-khai-cvi-package> > product-packages-engine-enforcement.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node product-packages-engine-enforcement.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display);
const W = t['font-weight']['display-min'];

// Grid (user units): four equal boxes, two columns (Moved, Moving) and two rows (Current, Change).
const VB = { w: 540, h: 315 };
const BW = 180, BH = 90, COL = [130, 330], ROW = [75, 200];
const SH = ROW[1] + BH - ROW[0], OFF = 12;              // shadow height 215, offset 12 right and down
const boxes = [
  [COL[0], ROW[0], 'Solution N'], [COL[1], ROW[0], '.kaal'],
  [COL[0], ROW[1], 'Solution N+1'], [COL[1], ROW[1], 'Engineering'],
];
const shadows = [[COL[0], c.sea, 'Product Packages'], [COL[1], c.brick, 'Engine Enforcement']];
const gapMid = (ROW[0] + BH + ROW[1]) / 2;              // centre of the gap between Current and Change

const shadow = ([x, fill]) => `<rect x="${x + OFF}" y="${ROW[0] + OFF}" width="${BW}" height="${SH}" fill="${fill}"/>`;
const label = ([x, , s]) => `<text x="${x + OFF + BW / 2}" y="${gapMid}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="17" font-weight="${W}" fill="${c.paper}">${s}</text>`;
const box = ([x, y, s]) => `<rect x="${x}" y="${y}" width="${BW}" height="${BH}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  <text x="${x + BW / 2}" y="${y + BH / 2}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="22" font-weight="${W}" fill="${c.ink}">${s}</text>`;

// Matrix axes (Owner-aligned sketch; y values are text baselines): column axis above the boxes
// (dimension in mono caps, the architecture it names in Newsreader), row axis left of the rows.
const mono = stack(f.mono);
const ax = (x, y, s, fam, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-size="${size}" fill="${fill}">${s}</text>`;
const dim = (x, y, s) => ax(x, y, s, mono, 10, c['ink-soft']);
const arch = (x, y, s) => ax(x, y, s, display, 17, c.ink);
const axes = [dim(220, 25, 'MOVED'), dim(420, 25, 'MOVING'), arch(220, 48, 'Solution Architecture'), arch(420, 48, 'Delivery Architecture'), dim(65, 123, 'CURRENT'), dim(65, 248, 'CHANGE')];

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">Product Packages and Engine Enforcement</title>
  <desc id="d">Four equal boxes in two columns and two rows. Moved column: Solution N (current) above Solution N+1 (change). Moving column: .kaal (current) above Engineering (change). Behind the Moved column, a Sea shadow box, Product Packages, spans both generations of Solution Architecture. Behind the Moving column, a Brick shadow box, Engine Enforcement, spans both generations of Delivery Architecture. Each shadow label sits in the gap between Current and Change. Two independent axes label the matrix: the columns MOVED (Solution Architecture) and MOVING (Delivery Architecture), the rows CURRENT and CHANGE.</desc>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${shadows.map(shadow).join('\n  ')}
  ${boxes.map(box).join('\n  ')}
  ${shadows.map(label).join('\n  ')}
  ${axes.join('\n  ')}
</svg>
`);
