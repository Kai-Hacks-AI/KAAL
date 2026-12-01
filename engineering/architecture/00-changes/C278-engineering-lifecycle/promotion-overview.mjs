// Generates promotion-overview.svg: Promoting at the centre, the three ways in (Developing, Hotfixing, Wiring)
// and the way out (Publishing). Colours and type families are read from @kaihacksai/khai-cvi (tokens.json);
// nothing is copied into KAAL. Usage: node promotion-overview.mjs <khai-cvi package dir>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node promotion-overview.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display);
const W = t['font-weight']['display-min'];

// Owner-aligned geometry (viewBox 640 x 363): circle centre (320,168) r 50; boxes 150 x 44.
const VB = { w: 640, h: 363 }, CX = 320, CY = 168, R = 50, BW = 150, BH = 44;
const BOX = { publishing: [245, 20], hotfixing: [55, 233], wiring: [435, 233], developing: [245, 299] };
const K = R * Math.SQRT1_2;                       // 35.36: the 45 degree points of the circle
const f2 = (n) => +n.toFixed(2);
const txt = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (name, [x, y]) => `<rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="2" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${txt(x + BW / 2, y + BH / 2 + 6, name[0].toUpperCase() + name.slice(1), 19, c.ink)}`;
const arrow = (x1, y1, x2, y2) => `<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-struct)"/>`;
const mk = `<marker id="a-struct" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker>`;
const [hx, hy] = BOX.hotfixing, [wx, wy] = BOX.wiring, [dx, dy] = BOX.developing, [px, py] = BOX.publishing;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 1.5}" height="${VB.h * 1.5}" role="img" aria-labelledby="t d">
  <title id="t">Promoting and the paths that meet it</title>
  <desc id="d">Promoting is the central circle. Developing, below it, leads up into it. Hotfixing, lower left, and Wiring, lower right, each lead from their upper inner corner into a lower quadrant of the circle. One arrow leaves the circle upward to Publishing, above it. Promotion is a separate common lifecycle that every path enters when it is ready.</desc>
  <defs>${mk}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${box('publishing', BOX.publishing)}
  ${box('hotfixing', BOX.hotfixing)}
  ${box('wiring', BOX.wiring)}
  ${box('developing', BOX.developing)}
  ${arrow(dx + BW / 2, dy, CX, CY + R)}
  ${arrow(hx + BW, hy, CX - K, CY + K)}
  ${arrow(wx, wy, CX + K, CY + K)}
  ${arrow(CX, CY - R, px + BW / 2, py + BH)}
  <circle cx="${CX}" cy="${CY}" r="${R}" fill="${c.brick}"/>
  ${txt(CX, CY + 6, 'Promoting', 19, c.paper)}
</svg>
`;
process.stdout.write(svg);
