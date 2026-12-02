// Generates target-protection.svg. Colours and type families are read from the
// @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node target-protection.mjs <path-to-khai-cvi-package> > target-protection.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node target-protection.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

const VB = { w: 720, h: 460 }, X0 = 39, SPAN = 642;
const CONSUMER = { y: 24, h: 60 };
const LANE = { y: 160, h: 96, w: 180, xs: [39, 270, 501] };
const BASE = { y: 340, h: 56 };
const lanes = [['Guard', 'PROTECTS A TARGET', 'main · a collector'], ['Controls', 'JUDGES FACTS', 'no target'], ['Testing', 'VERIFIES', 'Cases, evidence']];
const wires = ['DECLARATIONS · RUN FACTS', 'VERDICTS', 'EXECUTION EVIDENCE'];

const lab = (x, y, s, fill, size = 11, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="central" font-family="${mono}" font-size="${size}" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const nm = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (x, y, w, h, fill, stroke) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="1"` : ''}/>`;
const marker = `<marker id="a-sea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker>`;
const cx = (i) => LANE.xs[i] + LANE.w / 2;

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">Target protection: Guard, Controls and Testing</title>
  <desc id="d">A Consumer band spans the top. Three dashed Marsh lines run down from it to three equal boxes: Guard, Controls and Testing, labelled DECLARATIONS AND RUN FACTS, VERDICTS and EXECUTION EVIDENCE. No line joins the three boxes: none depends on another. Below them a band, Hosting and Foundation, is joined by an upward Sea arrow to each box: the only dependencies KAAL packages may have. Guard protects a target, Controls judge facts without knowing a target, Testing verifies.</desc>
  <defs>${marker}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${box(X0, CONSUMER.y, SPAN, CONSUMER.h, c['paper-warm'], c.sea)}
  ${lab(X0 + SPAN / 2, CONSUMER.y + 14, 'CONSUMER', c['ink-soft'])}
  ${nm(X0 + SPAN / 2, CONSUMER.y + 38, 'declares the protection of a target, composes Controls', 19, c.ink)}
  ${lanes.map((_, i) => `<line x1="${cx(i)}" y1="${CONSUMER.y + CONSUMER.h}" x2="${cx(i)}" y2="${LANE.y}" stroke="${c.marsh}" stroke-width="1.5" stroke-dasharray="6 4"/>
  ${i === 2 ? lab(cx(i) - 10, 122, wires[i], c['ink-soft'], 10, 'end') : lab(cx(i) + 10, 122, wires[i], c['ink-soft'], 10, 'start')}`).join('\n  ')}
  ${lanes.map(([s, ctx, sub], i) => `${box(LANE.xs[i], LANE.y, LANE.w, LANE.h, c['paper-warm'], c.sea)}
  ${lab(cx(i), LANE.y + 18, ctx, c['ink-soft'])}
  ${nm(cx(i), LANE.y + 52, s, 24, c.ink)}
  ${lab(cx(i), LANE.y + 78, sub.toUpperCase(), c['ink-soft'], 10)}`).join('\n  ')}
  ${lanes.map((_, i) => `<line x1="${cx(i)}" y1="${BASE.y}" x2="${cx(i)}" y2="${LANE.y + LANE.h}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`).join('\n  ')}
  ${box(X0, BASE.y, SPAN, BASE.h, c.brick)}
  ${lab(X0 + SPAN / 2, BASE.y + 15, 'THE ONLY KAAL DEPENDENCIES', c.paper)}
  ${nm(X0 + SPAN / 2, BASE.y + 37, 'Hosting · Foundation', 20, c.paper)}
  ${lab(X0 + SPAN / 2, 424, 'GUARD, CONTROLS AND TESTING DEPEND ON ONE ANOTHER NOT AT ALL', c['ink-soft'], 11)}
</svg>
`);
