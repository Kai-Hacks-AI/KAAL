// Generates promotion-overview.svg: Promoting at the centre; Developing, Hotfixing and Wiring each synchronize with it
// by a pair of opposed pull arrows; Publishing is pushed to, one way, by a dashed Marsh arrow; a legend explains both. Colours and type families are read from @kaihacksai/khai-cvi (tokens.json);
// nothing is copied into KAAL. Usage: node promotion-overview.mjs <khai-cvi package dir>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node promotion-overview.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), body = stack(f.body);
const W = t['font-weight']['display-min'];

// Owner-aligned geometry (viewBox 640 x 405): circle centre (320,168) r 50; boxes 150 x 44; separator and legend below.
const VB = { w: 640, h: 405 }, CX = 320, CY = 168, R = 50, BW = 150, BH = 44;
const BOX = { publishing: [245, 20], hotfixing: [55, 233], wiring: [435, 233], developing: [245, 299] };
const f2 = (n) => +n.toFixed(2);
const txt = (x, y, s, size, fill, fam = display, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-size="${size}" ${extra} fill="${fill}">${s}</text>`;
const box = (name, [x, y]) => `<rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="2" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${txt(x + BW / 2, y + BH / 2 + 6, name[0].toUpperCase() + name.slice(1), 19, c.ink, display, `font-weight="${W}"`)}`;
const sea = (x1, y1, x2, y2) => `<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-struct)"/>`;
const push = (x1, y1, x2, y2) => `<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}" stroke="${c.marsh}" stroke-width="1.5" stroke-dasharray="6 5" marker-end="url(#a-push)"/>`;
const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
const [hx, hy] = BOX.hotfixing, [wx, wy] = BOX.wiring, [dx, dy] = BOX.developing, [px, py] = BOX.publishing;

// A synchronized pull is two separate parallel arrows in opposite directions. Lateral: the arrow out of the circle
// meets the box at its upper inner corner; the return arrow starts on the adjoining vertical edge, offset downwards,
// and runs parallel to the first, ending at the circle.
const OUT = 14;                                          // how far down the vertical edge the return arrow starts
const lateral = (inner, top, dir) => {                  // dir -1: box on the left, +1: box on the right
  const sx = CX + dir * 43.52, sy = 192.60, ex = inner, ey = top;                 // out of the circle, to the corner
  const k = (ey - sy) / (ex - sx), rx = inner, ry = top + OUT;                   // the return arrow, parallel to it
  const tx = CX + dir * 35.12, ty = ry + k * (tx - rx);
  return sea(sx, sy, ex, ey) + '\n  ' + sea(rx, ry, tx, ty);
};
const vy = CY + Math.sqrt(R * R - 36);                   // the circle at x = centre +- 6
const legendY = 385;
const lx = (n) => 178 + n;                               // the legend is centred: arrows, label, gap, arrow, label
const leg = (x, y, s) => `<text x="${x}" y="${y}" font-family="${body}" font-size="14" fill="${c.ink}">${s}</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 1.5}" height="${f2(VB.h * 1.5)}" role="img" aria-labelledby="t d">
  <title id="t">Promoting and the paths that meet it</title>
  <desc id="d">Promoting is the central circle. Developing, below it, Hotfixing, lower left, and Wiring, lower right, each synchronize with it by a pair of parallel solid arrows in opposite directions, a synchronized pull. One dashed arrow leaves the circle upward to Publishing, above it: a push. The legend explains the two arrows. Promotion is a separate common lifecycle that every path enters when it is ready.</desc>
  <defs>${mk('a-struct', c.sea)}${mk('a-push', c.marsh)}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${box('publishing', BOX.publishing)}
  ${box('hotfixing', BOX.hotfixing)}
  ${box('wiring', BOX.wiring)}
  ${box('developing', BOX.developing)}
  <circle cx="${CX}" cy="${CY}" r="${R}" fill="${c.brick}"/>
  ${txt(CX, CY + 6, 'Promoting', 19, c.paper, display, `font-weight="${W}"`)}
  ${lateral(hx + BW, hy, -1)}
  ${lateral(wx, wy, 1)}
  ${sea(CX - 6, vy, CX - 6, dy)}
  ${sea(CX + 6, dy, CX + 6, vy)}
  ${push(CX, CY - R, px + BW / 2, py + BH)}
  <line x1="40" y1="365" x2="${VB.w - 40}" y2="365" stroke="${c.rule}" stroke-width="1"/>
  ${sea(lx(0), legendY - 5, lx(40), legendY - 5)}
  ${sea(lx(40), legendY + 5, lx(0), legendY + 5)}
  ${leg(lx(50), legendY + 5, 'Synchronized Pull')}
  ${push(lx(206), legendY, lx(246), legendY)}
  ${leg(lx(256), legendY + 5, 'Push')}
</svg>
`;
process.stdout.write(svg);
