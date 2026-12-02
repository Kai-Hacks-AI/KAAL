// Generates the AID actor diagram: the common contract of an actor, at the level of the contract, not of any one app or realization. The per-app strategies are separate Changes.
// Colours and type families are read from the @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node aid-flow.mjs <khai-cvi package dir> <actor> > <app>-flow.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, app] = process.argv.slice(2);
// The conceptual Actor spans its guarded workflow: expected Control Set, connecting actions and its act. Which concrete Controls, policy, configuration and wiring are the consumer's; the final Control Set of each Actor strategy is Controls' to define and is not drawn here.
const FLOWS = {
  actor: { name: 'Actor', input: 'Work', act: 'Act', out: 'Effect' },
};
if (!dir || !FLOWS[app]) { console.error('usage: node aid-flow.mjs <khai-cvi package dir> <actor>'); process.exit(2); }
const fl = FLOWS[app];
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

// The Actor owns a reusable workflow: its expected Controls, joined by connecting actions. The act is not a free-floating step between Controls; it is one of the connecting actions (Brick). The consumer supplies the concrete Controls, policy, configuration and wiring.
// Hosting enables the Actor from below (actor-neutral mechanics), and an arrow points upward, as everywhere: it means enables.
const MID = 79, IN = { x: 20, w: 110, h: 44 }, PAD = 20, GAP = 40, STEP = { w: 110, h: 56 }, LINK = 70;
const frame = { x: IN.x + IN.w + GAP, y: 14, h: 130 };
const s1 = { x: frame.x + PAD }, s2 = { x: s1.x + STEP.w + LINK }, s3 = { x: s2.x + STEP.w + LINK };
frame.w = s3.x + STEP.w + PAD - frame.x;
const OUT = { x: frame.x + frame.w + GAP, w: 110, h: 44 };
const HOST = { w: 150, h: 50, y: 184 }; HOST.x = frame.x + frame.w / 2 - HOST.w / 2;
const VB = { w: OUT.x + OUT.w + 20, h: HOST.y + HOST.h + 20 };

const mono11 = (x, y, s, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (x, y, w, h, fill = c['paper-warm']) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${c.sea}" stroke-width="1"/>`;
const plain = (b, s) => `${box(b.x, MID - b.h / 2, b.w, b.h)}\n  ${disp(b.x + b.w / 2, MID, s, 18, c.ink)}`;
const marker = `<marker id="a-sea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker>`;
const arrow = (x1, x2) => `<line x1="${x1}" y1="${MID}" x2="${x2}" y2="${MID}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;
const up = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;
const step = (b, owner, name, fill = c['paper-warm'], ink = c.ink, soft = c['ink-soft']) => `${box(b.x, MID - STEP.h / 2, STEP.w, STEP.h, fill)}\n  ${mono11(b.x + STEP.w / 2, MID - STEP.h / 2 + 14, owner, soft)}\n  ${disp(b.x + STEP.w / 2, MID - STEP.h / 2 + 36, name, 18, ink)}`;
const link = (a, b, label, ink = c['ink-soft']) => `${arrow(a.x + STEP.w, b.x)}\n  ${mono11((a.x + STEP.w + b.x) / 2, MID - 12, label, ink)}`;

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">${fl.name}: ${fl.input} to ${fl.out}</title>
  <desc id="d">The input ${fl.input} enters a frame labelled ${fl.name.toUpperCase()}, the conceptual ${fl.name} spanning its guarded workflow, captioned GUARDED WORKFLOW, EXPECTED CONTROL SET. Inside, from left to right: three Controls supplied by the consumer, joined by two connecting actions. The second connecting action is the ${fl.act}, drawn in Brick, the only step that changes the world; it is one of the actions that link the Controls and not a separate step between them. The frame leaves to the output ${fl.out}. Hosting, a box labelled MECHANICS below the frame, enables the ${fl.name} with an upward arrow. The consumer supplies the concrete Controls, policy, configuration and wiring; the ${fl.name} owns the workflow.</desc>
  <defs>${marker}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  <rect x="${frame.x}" y="${frame.y}" width="${frame.w}" height="${frame.h}" fill="none" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(frame.x + frame.w / 2, frame.y + 14, fl.name.toUpperCase(), c['ink-soft'])}
  ${mono11(frame.x + frame.w / 2, frame.y + frame.h - 14, 'GUARDED WORKFLOW · EXPECTED CONTROL SET', c['ink-soft'])}
  ${plain(IN, fl.input)}
  ${arrow(IN.x + IN.w, frame.x)}
  ${step(s1, "CONSUMER'S", 'Control')}
  ${link(s1, s2, 'action')}
  ${step(s2, "CONSUMER'S", 'Control')}
  ${link(s2, s3, 'act', c.brick)}
  ${step(s3, "CONSUMER'S", 'Control')}
  ${arrow(frame.x + frame.w, OUT.x)}
  ${plain(OUT, fl.out)}
  ${up(HOST.x + HOST.w / 2, HOST.y, frame.y + frame.h)}
  ${box(HOST.x, HOST.y, HOST.w, HOST.h)}
  ${mono11(HOST.x + HOST.w / 2, HOST.y + 15, 'MECHANICS', c['ink-soft'])}
  ${disp(HOST.x + HOST.w / 2, HOST.y + 36, 'Hosting', 18, c.ink)}
</svg>
`);
