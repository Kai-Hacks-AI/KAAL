// Generates engine-enforcement.svg. Colours and type families are read from the
// @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node engine-enforcement.mjs <path-to-khai-cvi-package> > engine-enforcement.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node engine-enforcement.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

// Grid (user units). Content spans x39 to x681 (642 wide) in every row.
const VB = { w: 720, h: 480 }, X0 = 39, SPAN = 642;
const REVIEW = { y: 24, h: 52 };
const MID = { y: 116, h: 84, w: 180, xs: [39, 270, 501] };          // Testing, Controls, Capabilities; gap 51
const GUARD = { y: 260, h: 60 };
const ST = { y: 390, h: 60, w: 147, gap: 18 };                        // four equal boxes, 4*147 + 3*18 = 642
// The stations of the delivery lifecycle, named as in this repository (engineering/13-source/controls/stations.mjs).
// Collecting, Hotfixing and Wiring are branch classes of Integrating (kaal/**, hotfix/**, wire/**), not stations of their own.
const STATIONS = ['Developing', 'Integrating', 'Promoting', 'Publishing'];

// A box with its name; with a contextual label (mono, centred) above the name when one is given.
const label = (x, y, w, h, s, fill) => `<text x="${x + w / 2}" y="${y + (h < 70 ? 12 : 17)}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const name = (x, y, w, h, s, size, fill, dy) => `<text x="${x + w / 2}" y="${y + h / 2 + dy}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (x, y, w, h, s, size, ctx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${ctx ? label(x, y, w, h, ctx, c['ink-soft']) + '\n  ' : ''}${name(x, y, w, h, s, size, c.ink, ctx ? (h < 70 ? 11 : 8) : 0)}`;
const mid = [['Testing', 'VERIFICATION'], ['Controls', 'GOVERNANCE'], ['Capabilities', 'OWNERSHIP']].map(([s, ctx], i) => box(MID.xs[i], MID.y, MID.w, MID.h, s, 22, ctx));
const midY = MID.y + MID.h / 2;
const ctlX = MID.xs[1] + MID.w / 2;
const stations = STATIONS.map((s, i) => ({ s, x: X0 + i * (ST.w + ST.gap) }));

const marker = (id, fill) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${fill}"/></marker>`;
const line = (x1, y1, x2, y2, stroke, id, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1.5"${dash ? ` stroke-dasharray="${dash}"` : ''} marker-end="url(#${id})"/>`;

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">Engine Enforcement: Capabilities, Testing, Controls, Guard and Review</title>
  <desc id="d">Review spans the top of the diagram. Below it, three equal boxes: Testing, Controls and Capabilities. A dashed Marsh arrow leads from Testing to Controls and a solid Sea arrow from Capabilities to Controls. Controls points down to Guard, a Brick band that spans the diagram and is labelled ENGINE ENFORCEMENT. Each of Review, Testing, Controls, Capabilities and Guard carries a centred contextual label above its name: VALIDATION, VERIFICATION, GOVERNANCE, OWNERSHIP and ENGINE ENFORCEMENT. Below Guard, four equal station boxes, each connected from Guard: Developing, Integrating, Promoting and Publishing.</desc>
  <defs>${marker('a-sea', c.sea)}${marker('a-marsh', c.marsh)}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${box(X0, REVIEW.y, SPAN, REVIEW.h, 'Review', 22, 'VALIDATION')}
  ${mid.join('\n  ')}
  ${line(MID.xs[0] + MID.w, midY, MID.xs[1], midY, c.marsh, 'a-marsh', '6 4')}
  ${line(MID.xs[2], midY, MID.xs[1] + MID.w, midY, c.sea, 'a-sea')}
  ${line(ctlX, MID.y + MID.h, ctlX, GUARD.y, c.sea, 'a-sea')}
  <rect x="${X0}" y="${GUARD.y}" width="${SPAN}" height="${GUARD.h}" fill="${c.brick}"/>
  ${name(X0, GUARD.y, SPAN, GUARD.h, 'Guard', 22, c.paper, 11)}
  ${label(X0, GUARD.y, SPAN, GUARD.h, 'ENGINE ENFORCEMENT', c.paper)}
  ${stations.map(({ x }) => line(x + ST.w / 2, GUARD.y + GUARD.h, x + ST.w / 2, ST.y, c.sea, 'a-sea')).join('\n  ')}
  ${stations.map(({ x, s }) => box(x, ST.y, ST.w, ST.h, s, 20)).join('\n  ')}
</svg>
`);
