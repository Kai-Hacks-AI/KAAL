// Generates the three AID strategy diagrams: one actor strategy each (Approve, Inspect, Dispatch), at the level of the strategy, not of any realization.
// Colours and type families are read from the @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node aid-flow.mjs <khai-cvi package dir> <approver|inspector|dispatcher> > <app>-flow.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, app] = process.argv.slice(2);
// The strategy of each actor: what it takes in and the act it performs once Controls give the go. Which Controls, and in what order, is the consumer's: not drawn.
const FLOWS = {
  approver: { name: 'Approver', input: 'Change', act: 'Approve' },
  inspector: { name: 'Inspector', input: 'Observation', act: 'Inspect' },
  dispatcher: { name: 'Dispatcher', input: 'Work', act: 'Dispatch' },
};
if (!dir || !FLOWS[app]) { console.error('usage: node aid-flow.mjs <khai-cvi package dir> <approver|inspector|dispatcher>'); process.exit(2); }
const fl = FLOWS[app];
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

// Controls judge, the actor acts, and an actor is not a control. The consumer wires up the Controls (their number, kind and order are the consumer's);
// their judgement ends in ALLOW or in a refusal. A refusal and UNKNOWN both end in no act. The actor performs the act through Hosting.
const MID = 70, IN = { x: 20, w: 110, h: 44 }, PAD = 20, R = 28, GAP = 40, CB = { w: 130, h: 56 };
const frame = { x: IN.x + IN.w + GAP, y: 14, h: 112 };
CB.x = frame.x + PAD;
const dCx = CB.x + CB.w + GAP + R;
frame.w = dCx + R + PAD - frame.x;
const APP = { x: frame.x + frame.w + GAP, w: 120, h: 84 }, ACT = { w: 100, h: 44 };
ACT.x = APP.x + APP.w + GAP;
const NO = { w: 150, h: 50, y: 164 }; NO.x = dCx - NO.w / 2;
const HOST = { x: APP.x, w: APP.w, y: 164, h: 50 };
const VB = { w: ACT.x + ACT.w + 20, h: 234 };

const mono11 = (x, y, s, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (x, y, w, h, fill = c['paper-warm']) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${c.sea}" stroke-width="1"/>`;
const plain = (b, y, h, s) => `${box(b.x, y, b.w, h)}\n  ${disp(b.x + b.w / 2, y + h / 2, s, 18, c.ink)}`;
const marker = `<marker id="a-sea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker>`;
const arrow = (x1, x2) => `<line x1="${x1}" y1="${MID}" x2="${x2}" y2="${MID}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;
const down = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">${fl.name}: the strategy ${fl.act}</title>
  <desc id="d">The input ${fl.input} enters a frame labelled WIRED BY THE CONSUMER, where the Controls judge. Their judgement ends in an ALLOW gate, a Brick diamond, which leaves the frame to the ${fl.name}, a box labelled ACTS, which then performs the act ${fl.act} through Hosting, a box below it labelled MECHANICS. A refusal, and UNKNOWN too, leave the diamond downward to a Brick box labelled No act. The ${fl.name} is not a control: Controls judge, the ${fl.name} acts.</desc>
  <defs>${marker}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  <rect x="${frame.x}" y="${frame.y}" width="${frame.w}" height="${frame.h}" fill="none" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(frame.x + frame.w / 2, frame.y + 11, 'WIRED BY THE CONSUMER', c['ink-soft'])}
  ${plain(IN, MID - IN.h / 2, IN.h, fl.input)}
  ${arrow(IN.x + IN.w, CB.x)}
  ${box(CB.x, MID - CB.h / 2, CB.w, CB.h)}
  ${mono11(CB.x + CB.w / 2, MID - CB.h / 2 + 14, 'CONTROLS', c['ink-soft'])}
  ${disp(CB.x + CB.w / 2, MID - CB.h / 2 + 36, 'Judge', 17, c.ink)}
  ${arrow(CB.x + CB.w, dCx - R)}
  <path d="M${dCx} ${MID - R} L${dCx + R} ${MID} L${dCx} ${MID + R} L${dCx - R} ${MID} Z" fill="${c.brick}"/>
  ${mono11(dCx, MID + 2, 'ALLOW', c.paper)}
  ${arrow(dCx + R, APP.x)}
  ${box(APP.x, MID - APP.h / 2, APP.w, APP.h)}
  ${mono11(APP.x + APP.w / 2, MID - APP.h / 2 + 16, 'ACTS', c['ink-soft'])}
  ${disp(APP.x + APP.w / 2, MID + 8, fl.name, 20, c.ink)}
  ${arrow(APP.x + APP.w, ACT.x)}
  ${plain(ACT, MID - ACT.h / 2, ACT.h, fl.act)}
  ${down(dCx, MID + R, NO.y)}
  ${box(NO.x, NO.y, NO.w, NO.h, c.brick)}
  ${mono11(NO.x + NO.w / 2, NO.y + 15, 'REFUSE · UNKNOWN', c.paper)}
  ${disp(NO.x + NO.w / 2, NO.y + 36, 'No act', 18, c.paper)}
  ${down(APP.x + APP.w / 2, MID + APP.h / 2, HOST.y)}
  ${box(HOST.x, HOST.y, HOST.w, HOST.h)}
  ${mono11(HOST.x + HOST.w / 2, HOST.y + 15, 'MECHANICS', c['ink-soft'])}
  ${disp(HOST.x + HOST.w / 2, HOST.y + 36, 'Hosting', 18, c.ink)}
</svg>
`);
