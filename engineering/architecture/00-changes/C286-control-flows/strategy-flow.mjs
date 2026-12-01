// Draft: one diagram per Controls strategy (same family as the AID flows): input, series of Controls, verdict.
// Colours and type families are read from the @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node aid-flow.mjs <khai-cvi package dir> <ratchet|drift|merge-route|trusted-steps> > <app>-flow.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, app] = process.argv.slice(2);
// Per app, the series of Controls that must hold, in order. Each is [type, the fact it establishes or the gate it gives]. The series differs per app:
// what is needed is what the app must be able to rely on before it decides to act, not a fixed pair.
const FLOWS = {
  ratchet: { name: 'Ratchet', input: 'Findings', out: 'Verdict', controls: [['DETECTIVE', 'Found'], ['PREVENTIVE', 'Not new'], ['PREVENTIVE', 'Shrinks']] },
  drift: { name: 'Drift', input: 'Live state', out: 'Verdict', controls: [['DETECTIVE', 'Pinned'], ['DETECTIVE', 'Current'], ['PREVENTIVE', 'Held']] },
  'merge-route': { name: 'Merge route', input: 'Route asked', out: 'Verdict', controls: [['DETECTIVE', 'Kind'], ['PREVENTIVE', 'Allowed']] },
  'trusted-steps': { name: 'Trusted steps', input: 'Steps', out: 'Verdict', controls: [['DETECTIVE', 'Complete'], ['DETECTIVE', 'Declared'], ['PREVENTIVE', 'Trusted']] },
};
if (!dir || !FLOWS[app]) { console.error('usage: node aid-flow.mjs <khai-cvi package dir> <ratchet|drift|merge-route|trusted-steps>'); process.exit(2); }
const fl = FLOWS[app];
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

// Controls judge, the app acts, and an app is not a control. Inside the frame, a series of Controls establishes what must be true and gives the ALLOW;
// the ALLOW leaves the frame to the app, which decides to act, and the act follows. Directive Controls (the criterion) stand behind the detective
// checks and corrective Controls act after a refusal: neither is on the path, so neither is drawn.
const MID = 73, N = fl.controls.length;
const IN = { x: 20, w: 110, h: 44 }, CB = { w: 104, h: 56, gap: 22 }, PAD = 20, R = 28, GAP = 40;
const frame = { x: IN.x + IN.w + GAP, y: 20, h: 110 };
const cx0 = frame.x + PAD;
const ctlBoxes = fl.controls.map(([type, fact], i) => ({ type, fact, x: cx0 + i * (CB.w + CB.gap) }));
const lastX = cx0 + N * CB.w + (N - 1) * CB.gap;
frame.w = lastX + PAD - frame.x;
const dCx0 = frame.x + frame.w + GAP;
const OUT = { w: 200, h: 56 };
OUT.x = dCx0 + 0;
const VB = { w: OUT.x + OUT.w + 20, h: 150 };

const mono11 = (x, y, s, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>`;
const plain = (b, y, h, s) => `${box(b.x, y, b.w, h)}\n  ${disp(b.x + b.w / 2, y + h / 2, s, 18, c.ink)}`;
const ctl = (b) => `${box(b.x, MID - CB.h / 2, CB.w, CB.h)}\n  ${mono11(b.x + CB.w / 2, MID - CB.h / 2 + 14, b.type, c['ink-soft'])}\n  ${disp(b.x + CB.w / 2, MID - CB.h / 2 + 36, b.fact, 17, c.ink)}`;
const marker = `<marker id="a-sea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker>`;
const arrow = (x1, x2) => `<line x1="${x1}" y1="${MID}" x2="${x2}" y2="${MID}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">${fl.name} strategy: ${fl.input} to ${fl.out}</title>
  <desc id="d">The input ${fl.input} enters a frame labelled ${fl.name.toUpperCase()} STRATEGY, where Controls do the judging as a series in this order: ${fl.controls.map(([ty, fa]) => `${ty} Control ${fa}`).join(', then ')}. The series ends in the ${fl.out}, a Brick box. UNKNOWN is never a pass.</desc>
  <defs>${marker}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  <rect x="${frame.x}" y="${frame.y}" width="${frame.w}" height="${frame.h}" fill="none" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(frame.x + frame.w / 2, frame.y + frame.h - 12, fl.name.toUpperCase() + ' STRATEGY', c['ink-soft'])}
  ${plain(IN, MID - IN.h / 2, IN.h, fl.input)}
  ${arrow(IN.x + IN.w, ctlBoxes[0].x)}
  ${ctlBoxes.map(ctl).join('\n  ')}
  ${ctlBoxes.slice(1).map((b, i) => arrow(ctlBoxes[i].x + CB.w, b.x)).join('\n  ')}
  ${arrow(lastX, OUT.x)}
  <rect x="${OUT.x}" y="${MID - OUT.h / 2}" width="${OUT.w}" height="${OUT.h}" fill="${c.brick}"/>
  ${mono11(OUT.x + OUT.w / 2, MID - 12, 'PASS · FAIL · UNKNOWN', c.paper)}
  ${disp(OUT.x + OUT.w / 2, MID + 8, fl.out, 20, c.paper)}
</svg>
`);
