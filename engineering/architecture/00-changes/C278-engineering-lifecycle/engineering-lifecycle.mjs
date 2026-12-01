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
const display = stack(f.display), mono = stack(f.mono), body = stack(f.body);
const W = t['font-weight']['display-min'];

// One grid. Four equal elements, two equal gates, two equal containers' height, one row.
const VB = { w: 1068, h: 312 };
const CY = 158;                                  // centre line of the main flow
const EW = 150, EH = 56, GS = 56;                // element 150 x 56, gate diamond 56 x 56
const CT = 44, CH = 216;                         // containers: top 44, height 216
const DEV = { x: 40, w: 746 }, LRN = { x: 822, w: 206 };
const X = { plan: 68, g1: 270, doo: 322, check: 528, g2: 730, act: 850 }; // left edges (g: centres)
const PLANc = X.plan + EW / 2, DOc = X.doo + EW / 2, CHKc = X.check + EW / 2;
const FB = CY + EH / 2 + 40;                     // y of the feedback routes below the flow
const AM = CT + 46;                              // y of the Amend route, inside Developing, between its name and the flow
const RUB = (DEV.x + DEV.w + LRN.x) / 2;         // x of the RUBICON boundary, between the containers

const txt = (x, y, s, fam, size, fill, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-size="${size}" ${extra} fill="${fill}">${s}</text>`;
const container = (b, name) => `<rect x="${b.x}" y="${CT}" width="${b.w}" height="${CH}" rx="3" fill="${c.paper}" stroke="${c.sea}" stroke-width="1.5"/>
  ${txt(b.x + b.w / 2, CT + 28, name, display, 18, c.ink, `font-weight="${W}"`)}`;
const element = (x, name) => `<rect x="${x}" y="${CY - EH / 2}" width="${EW}" height="${EH}" rx="2" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${txt(x + EW / 2, CY + 6, name, display, 20, c.ink, `font-weight="${W}"`)}`;
const gate = (cx) => `<path d="M${cx},${CY - GS / 2} L${cx + GS / 2},${CY} L${cx},${CY + GS / 2} L${cx - GS / 2},${CY} Z" fill="${c.brick}" stroke="${c.brick}" stroke-width="1.5"/>`;
const flow = (x1, x2) => `<line x1="${x1}" y1="${CY}" x2="${x2}" y2="${CY}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-struct)"/>`;
const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
const back = (pts) => `<path d="M${pts.map((p) => p.join(',')).join(' L')}" fill="none" stroke="${c.marsh}" stroke-width="1.5" marker-end="url(#a-feed)"/>`;
const rel = (x, y, s) => txt(x, y, s, body, 14, c.marsh);
const ctx = (x, y, s, extra = '') => txt(x, y, s, mono, 9.5, c['ink-soft'], `letter-spacing="1.5" ${extra}`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 1.5}" height="${VB.h * 1.5}" role="img" aria-labelledby="t d">
  <title id="t">Engineering lifecycle and RUBICON</title>
  <desc id="d">Two containers. Developing holds Plan, Do and Check from left to right; Learning holds Act. A validation gate sits between Plan and Do and a second between Check and Act. A dashed vertical line, RUBICON, separates Developing from Learning. Forward flow: Plan, validate, Do, Check, validate, Act. Refine returns from the first gate to Plan and Correct returns from Check to Do, both below the flow. Amend returns from the second gate to Plan above the flow, inside Developing. Verification is at Check; validation is at the two gates.</desc>
  <defs>${mk('a-struct', c.sea)}${mk('a-feed', c.marsh)}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${container(DEV, 'Developing')}
  ${container(LRN, 'Learning')}
  <line x1="${RUB}" y1="${CT - 14}" x2="${RUB}" y2="${CT + CH + 8}" stroke="${c.brick}" stroke-width="1.5" stroke-dasharray="6 5"/>
  ${element(X.plan, 'Plan')}
  ${element(X.doo, 'Do')}
  ${element(X.check, 'Check')}
  ${element(X.act, 'Act')}
  ${gate(X.g1)}
  ${gate(X.g2)}
  ${flow(X.plan + EW, X.g1 - GS / 2)}
  ${flow(X.g1 + GS / 2, X.doo)}
  ${flow(X.doo + EW, X.check)}
  ${flow(X.check + EW, X.g2 - GS / 2)}
  ${flow(X.g2 + GS / 2, X.act)}
  ${back([[X.g1, CY + GS / 2], [X.g1, FB], [PLANc, FB], [PLANc, CY + EH / 2]])}
  ${back([[CHKc, CY + EH / 2], [CHKc, FB], [DOc, FB], [DOc, CY + EH / 2]])}
  ${back([[X.g2, CY - GS / 2], [X.g2, AM], [PLANc, AM], [PLANc, CY - EH / 2]])}
  ${rel((PLANc + X.g1) / 2, FB - 8, 'refine')}
  ${rel((DOc + CHKc) / 2, FB - 8, 'correct')}
  ${rel((PLANc + X.g2) / 2, AM + 20, 'amend')}
  ${ctx(X.g1, CY - GS / 2 - 10, 'VALIDATE')}
  ${ctx(CHKc, CY - EH / 2 - 10, 'VERIFY')}
  ${ctx(X.g2, CY + GS / 2 + 18, 'VALIDATE')}
  ${txt(RUB, CT + CH + 28, 'RUBICON', mono, 11, c.brick, 'letter-spacing="2"')}
</svg>
`;
process.stdout.write(svg);
