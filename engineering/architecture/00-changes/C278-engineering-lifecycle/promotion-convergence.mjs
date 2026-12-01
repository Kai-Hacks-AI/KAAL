// Generates promotion-convergence.svg: the normal development, Hotfix and WIRE paths converge on Promotion.
// Colours and type families are read from @kaihacksai/khai-cvi (tokens.json); nothing is copied into KAAL.
// Same grammar and grid as engineering-lifecycle.mjs. Usage: node promotion-convergence.mjs <khai-cvi package dir>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node promotion-convergence.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

const EW = 150, EH = 56, GS = 56, CT = 44, PITCH = 88;
const ROWS = [126, 126 + PITCH, 126 + 2 * PITCH];                // centre lines of the three paths
const MID = ROWS[1], CH = ROWS[2] + EH / 2 + 30 - CT;
const A = { x: 40, w: 290 }, B = { x: 440, w: 206 };
const EX = 68, GX = 270, BUS = 390, PX = B.x + 28;
const VB = { w: B.x + B.w + 40, h: CT + CH + 40 };

const txt = (x, y, s, fam, size, fill, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-size="${size}" ${extra} fill="${fill}">${s}</text>`;
const container = (b, name) => `<rect x="${b.x}" y="${CT}" width="${b.w}" height="${CH}" rx="3" fill="${c.paper}" stroke="${c.sea}" stroke-width="1.5"/>
  ${txt(b.x + b.w / 2, CT + 28, name, display, 18, c.ink, `font-weight="${W}"`)}`;
const element = (x, cy, name) => `<rect x="${x}" y="${cy - EH / 2}" width="${EW}" height="${EH}" rx="2" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${txt(x + EW / 2, cy + 6, name, display, 20, c.ink, `font-weight="${W}"`)}`;
const gate = (cy) => `<path d="M${GX},${cy - GS / 2} L${GX + GS / 2},${cy} L${GX},${cy + GS / 2} L${GX - GS / 2},${cy} Z" fill="${c.brick}" stroke="${c.brick}" stroke-width="1.5"/>`;
const line = (x1, y1, x2, y2, arrow) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5"${arrow ? ' marker-end="url(#a-struct)"' : ''}/>`;
const mk = `<marker id="a-struct" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker>`;
const ctx = (x, y, s) => txt(x, y, s, mono, 9.5, c['ink-soft'], 'letter-spacing="1.5"');
const NAMES = ['Development', 'Hotfix', 'Wire'];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 1.5}" height="${VB.h * 1.5}" role="img" aria-labelledby="t d">
  <title id="t">Paths into Promotion</title>
  <desc id="d">Two containers. Paths holds three equal rows, Development, Hotfix and Wire, each ending at its own validation gate. An arrow leaves each gate; the three join and enter Promotion, the one element of the second container. Promotion is a separate common lifecycle that every path enters when it is ready.</desc>
  <defs>${mk}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${container(A, 'Paths')}
  ${container(B, 'Promoting')}
  ${ROWS.map((cy, i) => `${element(EX, cy, NAMES[i])}\n  ${gate(cy)}\n  ${line(EX + EW, cy, GX - GS / 2, cy)}\n  ${ctx(GX, cy - GS / 2 - 10, 'VALIDATE')}`).join('\n  ')}
  ${line(GX + GS / 2, ROWS[0], BUS, ROWS[0])}
  ${line(BUS, ROWS[0], BUS, ROWS[2])}
  ${line(GX + GS / 2, ROWS[2], BUS, ROWS[2])}
  ${line(GX + GS / 2, MID, PX, MID, true)}
  ${element(PX, MID, 'Promotion')}
</svg>
`;
process.stdout.write(svg);
