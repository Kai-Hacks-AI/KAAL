// Draft: the four Controls strategies side by side, each by the one question it answers, all sharing one verdict semantics.
// No sequence of Controls is drawn: a strategy is not one prescribed ordered series.
// Colours and type families are read from @kaihacksai/khai-cvi (tokens.json). Usage: node selection-contract.mjs <khai-cvi package dir> > selection-contract.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const t = JSON.parse(readFileSync(join(process.argv[2], 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono), W = t['font-weight']['display-min'];
const COLS = [['RATCHET', 'Has it got worse', 'than the baseline?'], ['DRIFT', 'Does observed state', 'match declared state?'], ['ROUTING', 'Which paths are', 'eligible to take?'], ['ASSIGNMENT', 'Who is assigned,', 'and has accepted?']];
const VB = { w: 762, h: 250 }, bw = 164, bh = 84, gap = 18, x0 = 26, top = 24, bandY = 150, bandH = 56;
const X = (i) => x0 + i * (bw + gap);
const mono11 = (x, y, s, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const col = ([n, l1, l2], i) => `<rect x="${X(i)}" y="${top}" width="${bw}" height="${bh}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(X(i) + bw / 2, top + 16, n, c['ink-soft'])}
  ${disp(X(i) + bw / 2, top + 44, l1, 15, c.ink)}
  ${disp(X(i) + bw / 2, top + 64, l2, 15, c.ink)}
  <line x1="${X(i) + bw / 2}" y1="${top + bh}" x2="${X(i) + bw / 2}" y2="${bandY}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a)"/>`;
const bandW = X(3) + bw - x0;
process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">The four Controls strategies and their one shared verdict</title>
  <desc id="d">Four strategies side by side, each named with the single question it answers: Ratchet, has it got worse than the baseline; Drift, does observed state match declared state; Routing, which paths are eligible to take; Assignment, who is assigned and has accepted. Each ends in the same Brick band with the verdicts PASS, FAIL and UNKNOWN. Several strategies may apply to one Change and none judges what another judges.</desc>
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker></defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${COLS.map(col).join('\n  ')}
  <rect x="${x0}" y="${bandY}" width="${bandW}" height="${bandH}" fill="${c.brick}"/>
  ${mono11(x0 + bandW / 2, bandY + 18, 'PASS · FAIL · UNKNOWN', c.paper)}
  ${disp(x0 + bandW / 2, bandY + 38, 'One verdict for every strategy', 18, c.paper)}
  ${mono11(VB.w / 2, bandY + bandH + 28, 'SEVERAL MAY APPLY TO ONE CHANGE, NONE JUDGES WHAT ANOTHER JUDGES', c['ink-soft'])}
</svg>
`);
