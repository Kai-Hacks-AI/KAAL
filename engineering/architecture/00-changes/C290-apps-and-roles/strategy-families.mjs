// Generates strategy-families.svg: Judge versus Actor, the two families of strategies that Controls provides, explained by the picture alone.
// A Judge reads evidence and changes nothing; its verdict (PASS, FAIL or UNKNOWN) is all it produces. An Actor strategy changes the world, and only on a PASS.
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
const JUDGE = ['Ratchet', 'Drift', 'Routing', 'Assignment'], ACTOR = ['Approve Work', 'Inspect Work', 'Dispatch Work'];
const FRAME = { y: 20, h: 300, w: 200 }, SB = { w: 150, h: 40, gap: 12 }, GAP = 44, SIDE = { w: 110, h: 50 }, VERD = { w: 170, h: 64 };
const MID = FRAME.y + FRAME.h / 2;
const evidence = { x: 20, w: SIDE.w };
const jf = { x: evidence.x + evidence.w + GAP, w: FRAME.w };
const verdict = { x: jf.x + jf.w + GAP, w: VERD.w };
const af = { x: verdict.x + verdict.w + GAP, w: FRAME.w };
const effect = { x: af.x + af.w + GAP, w: SIDE.w };
const HAP = { y: FRAME.y + FRAME.h + 24, h: 56 };
const VB = { w: effect.x + effect.w + 20, h: HAP.y + HAP.h + 20 };
const mono11 = (x, y, s, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (x, y, w, h, fill = c['paper-warm']) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${c.sea}" stroke-width="1"/>`;
const arrow = (x1, x2) => `<line x1="${x1}" y1="${MID}" x2="${x2}" y2="${MID}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;
const frame = (fr, label, caption, names) => {
  const total = names.length * SB.h + (names.length - 1) * SB.gap, y0 = MID - total / 2 - 4, bx = fr.x + (fr.w - SB.w) / 2;
  return `<rect x="${fr.x}" y="${FRAME.y}" width="${fr.w}" height="${FRAME.h}" fill="none" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(fr.x + fr.w / 2, FRAME.y + 14, label, c['ink-soft'])}
  ${names.map((n, i) => `${box(bx, y0 + i * (SB.h + SB.gap), SB.w, SB.h)}\n  ${disp(bx + SB.w / 2, y0 + i * (SB.h + SB.gap) + SB.h / 2, n, 19, c.ink)}`).join('\n  ')}
  ${caption.split(' · ').map((l, i, a) => mono11(fr.x + fr.w / 2, FRAME.y + FRAME.h - 14 - (a.length - 1 - i) * 15, l, c['ink-soft'])).join('\n  ')}`;
};
const plain = (b, s) => `${box(b.x, MID - SIDE.h / 2, b.w, SIDE.h)}\n  ${disp(b.x + b.w / 2, MID, s, 18, c.ink)}`;
process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">Judge versus Actor</title>
  <desc id="d">From left to right: Evidence enters a frame labelled JUDGE, holding the strategies Ratchet, Drift, Routing and Assignment, captioned READS, CHANGES NOTHING. Its only product is a Brick box named Verdict, labelled PASS, FAIL, UNKNOWN. The Verdict enters a frame labelled ACTOR, holding the strategies Approve Work, Inspect Work and Dispatch Work, captioned CHANGES THE WORLD, ONLY ON PASS. Its product is the Effect. A band named HAPTIC, who can judge or act, spans both frames; it is defined by Controls and only pointed to here. A Judge only reads and says; an Actor only changes something, and only after a pass.</desc>
  <defs><marker id="a-sea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker></defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${plain(evidence, 'Evidence')}
  ${arrow(evidence.x + evidence.w, jf.x)}
  ${frame(jf, 'JUDGE', 'READS · CHANGES NOTHING', JUDGE)}
  ${arrow(jf.x + jf.w, verdict.x)}
  <rect x="${verdict.x}" y="${MID - VERD.h / 2}" width="${verdict.w}" height="${VERD.h}" fill="${c.brick}" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(verdict.x + verdict.w / 2, MID - 12, 'PASS · FAIL · UNKNOWN', c.paper).replace('font-size="11"', 'font-size="9"')}
  ${disp(verdict.x + verdict.w / 2, MID + 12, 'Verdict', 20, c.paper)}
  ${arrow(verdict.x + verdict.w, af.x)}
  ${frame(af, 'ACTOR', 'CHANGES THE WORLD · ONLY ON PASS', ACTOR)}
  ${arrow(af.x + af.w, effect.x)}
  ${plain(effect, 'Effect')}
  ${box(jf.x, HAP.y, af.x + af.w - jf.x, HAP.h)}
  ${disp((jf.x + af.x + af.w) / 2, HAP.y + 20, 'HAPTIC', 20, c.ink)}
  ${mono11((jf.x + af.x + af.w) / 2, HAP.y + 42, 'WHO CAN JUDGE OR ACT', c['ink-soft'])}
</svg>
`);
