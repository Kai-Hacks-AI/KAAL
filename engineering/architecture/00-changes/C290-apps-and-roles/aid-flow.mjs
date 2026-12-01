// Generates the three AID flow diagrams: what must be true before an app is willing to act.
// Colours and type families are read from the @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node aid-flow.mjs <khai-cvi package dir> <approver|inspector|dispatcher> > <app>-flow.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, app] = process.argv.slice(2);
// Per app, the series of Controls that must hold, in order. Each is [type, the fact it establishes or the gate it gives]. The series differs per app:
// what is needed is what the app must be able to rely on before it decides to act, not a fixed pair.
const FLOWS = {
  approver: { name: 'Approver', input: 'Change', act: 'Approve', controls: [['DETECTIVE', 'Shaped'], ['DETECTIVE', 'Compliant'], ['PREVENTIVE', 'Independent']] },
  inspector: { name: 'Inspector', input: 'Observation', act: 'Attest', controls: [['DETECTIVE', 'Authentic'], ['DETECTIVE', 'Bound'], ['PREVENTIVE', 'Once']] },
  dispatcher: { name: 'Dispatcher', input: 'Work', act: 'Dispatch', controls: [['DETECTIVE', 'Ready'], ['DETECTIVE', 'Unclaimed'], ['PREVENTIVE', 'Room'], ['PREVENTIVE', 'Unmoved']] },
};
if (!dir || !FLOWS[app]) { console.error('usage: node aid-flow.mjs <khai-cvi package dir> <approver|inspector|dispatcher>'); process.exit(2); }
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
const dCx = cx0 + N * CB.w + (N - 1) * CB.gap + CB.gap + R;
frame.w = dCx + R + PAD - frame.x;
const APP = { x: frame.x + frame.w + GAP, w: 120, h: 84 }, ACT = { w: 100, h: 44 };
ACT.x = APP.x + APP.w + GAP;
const VB = { w: ACT.x + ACT.w + 20, h: 150 };

const mono11 = (x, y, s, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>`;
const plain = (b, y, h, s) => `${box(b.x, y, b.w, h)}\n  ${disp(b.x + b.w / 2, y + h / 2, s, 18, c.ink)}`;
const ctl = (b) => `${box(b.x, MID - CB.h / 2, CB.w, CB.h)}\n  ${mono11(b.x + CB.w / 2, MID - CB.h / 2 + 14, b.type, c['ink-soft'])}\n  ${disp(b.x + CB.w / 2, MID - CB.h / 2 + 36, b.fact, 17, c.ink)}`;
const marker = `<marker id="a-sea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker>`;
const arrow = (x1, x2) => `<line x1="${x1}" y1="${MID}" x2="${x2}" y2="${MID}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;
const seq = fl.controls.map(([type]) => type.toLowerCase()).join(', ');

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">${fl.name}: ${fl.input} to ${fl.act}</title>
  <desc id="d">The input ${fl.input} enters a frame labelled WORKFLOW EXPECTATION, where Controls do the judging, as a series in this order: ${fl.controls.map(([ty, fa]) => `${ty} Controls establishing ${fa}`).join(', then ')}. The series ends in an ALLOW gate, a Brick diamond. The ALLOW leaves the frame and reaches the ${fl.name}, a box labelled ACTS outside the frame, which then performs the act ${fl.act}. The ${fl.name} is not a control: a control allows it to decide to act.</desc>
  <defs>${marker}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  <rect x="${frame.x}" y="${frame.y}" width="${frame.w}" height="${frame.h}" fill="none" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(frame.x + frame.w / 2, frame.y + frame.h - 12, 'WORKFLOW EXPECTATION', c['ink-soft'])}
  ${plain(IN, MID - IN.h / 2, IN.h, fl.input)}
  ${arrow(IN.x + IN.w, ctlBoxes[0].x)}
  ${ctlBoxes.map(ctl).join('\n  ')}
  ${ctlBoxes.slice(1).map((b, i) => arrow(ctlBoxes[i].x + CB.w, b.x)).join('\n  ')}
  ${arrow(ctlBoxes[N - 1].x + CB.w, dCx - R)}
  <path d="M${dCx} ${MID - R} L${dCx + R} ${MID} L${dCx} ${MID + R} L${dCx - R} ${MID} Z" fill="${c.brick}"/>
  ${mono11(dCx, MID + 2, 'ALLOW', c.paper)}
  ${arrow(dCx + R, APP.x)}
  ${box(APP.x, MID - APP.h / 2, APP.w, APP.h)}
  ${mono11(APP.x + APP.w / 2, MID - APP.h / 2 + 16, 'ACTS', c['ink-soft'])}
  ${disp(APP.x + APP.w / 2, MID + 8, fl.name, 20, c.ink)}
  ${arrow(APP.x + APP.w, ACT.x)}
  ${plain(ACT, MID - ACT.h / 2, ACT.h, fl.act)}
</svg>
`);
