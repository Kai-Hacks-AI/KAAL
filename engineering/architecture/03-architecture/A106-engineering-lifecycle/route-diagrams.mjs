// Generates hotfix-lifecycle.svg and wire-lifecycle.svg, same grammar as engineering-lifecycle.svg.
// Colours and type families are read from @kaihacksai/khai-cvi (tokens.json); nothing is copied into KAAL.
// Usage: node route-diagrams.mjs <khai-cvi package dir> <hotfix|wire> > <route>-lifecycle.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, route] = process.argv.slice(2);
const SPEC = {
  hotfix: { title: 'Hotfix lifecycle', name: 'Hotfixing', els: ['Defect', 'Fix', 'Check'],
    desc: 'One container, Hotfixing, holds Defect, Fix and Check from left to right. Correct returns from Check to Fix below the flow. Verification is at Check. A hotfix is not a PDCA cycle: Fix carries planning and doing together. Validation at entry into the hotfix target branch, and Promotion, are outside this diagram.' },
  wire: { title: 'WIRE lifecycle', name: 'Wiring', els: ['Source', 'Install', 'Check'],
    desc: 'One container, Wiring, holds Source, Install and Check from left to right. Correct returns from Check to Install below the flow: wiring may correct the installation, not modify its source. Verification is at Check. A WIRE develops nothing: it installs what Source already holds. Validation and Promotion are outside this diagram.' },
}[route];
if (!dir || !SPEC) { console.error('usage: node route-diagrams.mjs <khai-cvi package dir> <hotfix|wire>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono), body = stack(f.body);
const W = t['font-weight']['display-min'];

const VB = { w: 698, h: 312 }, CY = 158, EW = 150, EH = 56, CT = 44, CH = 216;   // the grid of engineering-lifecycle.mjs
const EX = [68, 274, 480], PAD = 28;                       // the elements of the PDCA grid; the container is symmetric around them
const A = { x: 40, w: EX[2] + EW + PAD - 40 };
const FB = CY + EH / 2 + 40;
const txt = (x, y, s, fam, size, fill, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-size="${size}" ${extra} fill="${fill}">${s}</text>`;
const container = (b, name) => `<rect x="${b.x}" y="${CT}" width="${b.w}" height="${CH}" rx="3" fill="${c.paper}" stroke="${c.sea}" stroke-width="1.5"/>
  ${txt(b.x + b.w / 2, CT + 28, name, display, 18, c.ink, `font-weight="${W}"`)}`;
const element = (x, name) => `<rect x="${x}" y="${CY - EH / 2}" width="${EW}" height="${EH}" rx="2" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${txt(x + EW / 2, CY + 6, name, display, 20, c.ink, `font-weight="${W}"`)}`;
const flow = (x1, x2) => `<line x1="${x1}" y1="${CY}" x2="${x2}" y2="${CY}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-struct)"/>`;
const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
const mid = (i) => EX[i] + EW / 2;
const from = 2, to = 1, label = 'correct';             // Check back to the element before it: Fix, or Install
const back = `<path d="M${mid(from)},${CY + EH / 2} L${mid(from)},${FB} L${mid(to)},${FB} L${mid(to)},${CY + EH / 2}" fill="none" stroke="${c.marsh}" stroke-width="1.5" marker-end="url(#a-feed)"/>`;
const ctx = (x, y, s) => txt(x, y, s, mono, 9.5, c['ink-soft'], 'letter-spacing="1.5"');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 1.5}" height="${VB.h * 1.5}" role="img" aria-labelledby="t d">
  <title id="t">${SPEC.title}</title>
  <desc id="d">${SPEC.desc}</desc>
  <defs>${mk('a-struct', c.sea)}${mk('a-feed', c.marsh)}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${container(A, SPEC.name)}
  ${SPEC.els.map((n, i) => element(EX[i], n)).join('\n  ')}
  ${flow(EX[0] + EW, EX[1])}
  ${flow(EX[1] + EW, EX[2])}
  ${back}
  ${txt((mid(from) + mid(to)) / 2, FB - 8, label, body, 14, c.marsh)}
  ${ctx(mid(2), CY - EH / 2 - 10, 'VERIFY')}
</svg>
`;
process.stdout.write(svg);
