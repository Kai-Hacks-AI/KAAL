// Generates strategy-families.svg: the two families of strategies that Controls provides (Control strategies judge, actor strategies act), the consumer that selects and wires them, and Hosting.
// Colours and type families are read from the @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node strategy-families.mjs <path-to-khai-cvi-package> > strategy-families.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node strategy-families.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];
const VB = { w: 720, h: 458 }, X0 = 39, FULL = 642, MID = X0 + FULL / 2;
const CONSUMER = { y: 24, h: 52 }, CTL = { y: 108, h: 242 }, HOST = { y: 378, h: 52 };
// Two families of strategies. The Control strategies judge; the actor strategies act. Controls provides both; the family of actor strategies is not an exhaustive actor model.
const ROWS = [
  { label: 'CONTROL STRATEGIES · JUDGE', y: 188, h: 48, names: ['Ratchet', 'Drift', 'Merge route', 'Trusted steps'], w: 140, gap: 14 },
  { label: 'ACTOR STRATEGIES · ACT', y: 270, h: 56, names: ['Approve', 'Inspect', 'Dispatch'], w: 190, gap: 18 },
];
const mono11 = (x, y, s, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const band = (y, h, ctx, nm, fill) => `<rect x="${X0}" y="${y}" width="${FULL}" height="${h}" fill="${fill}" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(MID, y + 14, ctx, c['ink-soft'])}
  ${disp(MID, y + 35, nm, 22, c.ink)}`;
const up = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;
const wire = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5" stroke-dasharray="2 3"/>`;
const row = (r) => {
  const total = r.names.length * r.w + (r.names.length - 1) * r.gap, x0 = MID - total / 2;
  return `${mono11(MID, r.y - 14, r.label, c['ink-soft'])}\n  ` + r.names.map((n, i) => { const x = x0 + i * (r.w + r.gap); return `<rect x="${x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>\n  ${disp(x + r.w / 2, r.y + r.h / 2, n, 20, c.ink)}`; }).join('\n  ');
};
process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">The two families of strategies that Controls provides</title>
  <desc id="d">A band named Controls holds two rows. The first row, labelled CONTROL STRATEGIES JUDGE, has Ratchet, Drift, Merge route and Trusted steps. The second row, labelled ACTOR STRATEGIES ACT, has Approve, Inspect and Dispatch. Above, a band named Consumer, labelled POLICY, COMPOSITION and WIRING, selects, configures and wires the building blocks that Controls provides: an upward arrow from Controls to the Consumer means enables, and a dashed line without an arrowhead is the consumer's wiring. Below, a band named Hosting, labelled MECHANICS and ACTOR-NEUTRAL, enables Controls with an upward arrow.</desc>
  <defs><marker id="a-sea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker></defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${band(CONSUMER.y, CONSUMER.h, 'POLICY · COMPOSITION · WIRING', 'Consumer', c['paper-warm'])}
  ${band(CTL.y, CTL.h, 'GOVERNANCE', 'Controls', c.paper)}
  ${ROWS.map(row).join('\n  ')}
  ${band(HOST.y, HOST.h, 'MECHANICS · ACTOR-NEUTRAL', 'Hosting', c['paper-warm'])}
  ${up(X0 + 150, CTL.y, CONSUMER.y + CONSUMER.h)}
  ${wire(X0 + FULL - 150, CTL.y, CONSUMER.y + CONSUMER.h)}
  ${up(MID, HOST.y, CTL.y + CTL.h)}
</svg>
`);
