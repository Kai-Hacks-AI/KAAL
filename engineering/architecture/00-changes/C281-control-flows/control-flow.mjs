// Draft: how the four types of Control play together around a Change. No other KAAL detail is named.
// Colours and type families are read from @kaihacksai/khai-cvi (tokens.json). Usage: node control-flow.mjs <khai-cvi package dir> > control-flow.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const t = JSON.parse(readFileSync(join(process.argv[2], 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono), W = t['font-weight']['display-min'];
const VB = { w: 760, h: 330 }, bw = 98, bh = 56, gap = 24, x0 = 26, MID = 170;
const X = (i) => x0 + i * (bw + gap);
const mono11 = (x, y, s, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (i, type, name, fill) => `<rect x="${X(i)}" y="${MID - bh / 2}" width="${bw}" height="${bh}" fill="${fill ?? c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${type ? mono11(X(i) + bw / 2, MID - 11, type, fill ? c.paper : c['ink-soft']) : ''}
  ${disp(X(i) + bw / 2, MID + (type ? 10 : 0), name, 17, fill ? c.paper : c.ink)}`;
const arrow = (i) => `<line x1="${X(i) + bw}" y1="${MID}" x2="${X(i + 1)}" y2="${MID}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a)"/>`;
const down = (i) => `<line x1="${X(i) + bw / 2}" y1="76" x2="${X(i) + bw / 2}" y2="${MID - bh / 2}" stroke="${c.sea}" stroke-width="1.5" stroke-dasharray="2 3" marker-end="url(#a)"/>`;
const bx = X(5) + bw / 2, cx = X(0) + bw / 2, by = MID + bh / 2, yb = 270;
const steps = [[0, '', 'Change'], [1, 'PREVENTIVE', 'Gates'], [2, '', 'Effect'], [3, 'DETECTIVE', 'Observes'], [4, '', 'Finding', c.brick], [5, 'CORRECTIVE', 'Puts right']];
process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">How the four types of Control play together around a Change</title>
  <desc id="d">A Directive band at the top says what is expected and reaches the Change and each of the three other types. A Change passes a Preventive Control that gates it, takes effect, is observed by a Detective Control, which produces a Finding, which a Corrective Control puts right by a new Change that returns to the start.</desc>
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker></defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  <rect x="${x0}" y="20" width="${X(5) + bw - x0}" height="56" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(VB.w / 2, 34, 'DIRECTIVE', c['ink-soft'])}
  ${disp(VB.w / 2, 58, 'Says what is expected', 18, c.ink)}
  ${[0, 1, 3, 5].map(down).join('\n  ')}
  ${steps.map(([i, ty, n, fl]) => box(i, ty, n, fl)).join('\n  ')}
  ${[0, 1, 2, 3, 4].map(arrow).join('\n  ')}
  <path d="M${bx} ${by} L${bx} ${yb} L${cx} ${yb} L${cx} ${by + 2}" fill="none" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a)"/>
  ${mono11(VB.w / 2, yb + 18, 'A CORRECTIVE CHANGE RETURNS TO THE START', c['ink-soft'])}
</svg>
`);
