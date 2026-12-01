// Generates apps-and-roles.svg. Colours and type families are read from the
// @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node apps-and-roles.mjs <path-to-khai-cvi-package> > apps-and-roles.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node apps-and-roles.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

// Grid (user units). Three equal columns over x39 to x681: 3*200 + 2*21 = 642. Order is the mnemonic: Approve, Inspect, Dispatch.
const VB = { w: 720, h: 380 }, X0 = 39, COL = { w: 200, gap: 21 };
const CTL = { y: 24, h: 60 };
const APP = { y: 128, h: 120 };
const PRINCIPLE = { y: 292, h: 60 };
// Each app is assigned a job and acts only when the controls that govern that job give the go (Controls govern, A108).
// Kind of authority and kind of act. The acts are platform-neutral (approve work, inspect work, dispatch work); every GitHub mechanic is Hosting's. The three jobs are disjoint: no act belongs to two apps (A230 relations, T2094).
const APPS = [
  { name: 'Approver', authority: 'CONSENTS', act: 'approves work' },
  { name: 'Inspector', authority: 'ATTESTS', act: 'inspects work' },
  { name: 'Dispatcher', authority: 'INITIATES', act: 'dispatches work' },
].map((a, i) => ({ ...a, x: X0 + i * (COL.w + COL.gap) }));

const mid = (x) => x + COL.w / 2;
const mono11 = (x, y, s, fill) => `<text x="${mid(x)}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${mid(x)}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const rect = (x, y, h, fill, stroke) => `<rect x="${x}" y="${y}" width="${COL.w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
const marker = (id, fill) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${fill}"/></marker>`;

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">The AID apps: what each is for</title>
  <desc id="d">Three equal app boxes in a row, in the order of the mnemonic: Approver, Inspector, Dispatcher. Each carries a centred authority label above its name and a short act below it: the Approver CONSENTS and approves work, the Inspector ATTESTS and inspects work, the Dispatcher INITIATES and dispatches work. Across the top, a band labelled GOVERNANCE and named Controls, with an arrow down to each app: an app acts only when its controls give the go. Below the apps, a band labelled PRINCIPLE reads: No act belongs to two apps.</desc>
  <defs>${marker('a-sea', c.sea)}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  <rect x="${X0}" y="${CTL.y}" width="${3 * COL.w + 2 * COL.gap}" height="${CTL.h}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  <text x="${X0 + 321}" y="${CTL.y + 17}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${c['ink-soft']}">GOVERNANCE</text>
  <text x="${X0 + 321}" y="${CTL.y + 41}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="22" font-weight="${W}" fill="${c.ink}">Controls</text>
  ${APPS.map((a) => `<line x1="${mid(a.x)}" y1="${CTL.y + CTL.h}" x2="${mid(a.x)}" y2="${APP.y}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>
  ${rect(a.x, APP.y, APP.h, c['paper-warm'], c.sea)}
  ${mono11(a.x, APP.y + 17, a.authority, c['ink-soft'])}
  ${disp(a.x, APP.y + 56, a.name, 24, c.ink)}
  ${disp(a.x, APP.y + 92, a.act, 16, c['ink-soft'])}
`).join('\n  ')}
  <rect x="${X0}" y="${PRINCIPLE.y}" width="${3 * COL.w + 2 * COL.gap}" height="${PRINCIPLE.h}" fill="${c.paper}" stroke="${c.sea}" stroke-width="1"/>
  <text x="${X0 + 321}" y="${PRINCIPLE.y + 17}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${c['ink-soft']}">PRINCIPLE</text>
  <text x="${X0 + 321}" y="${PRINCIPLE.y + 41}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="20" font-weight="${W}" fill="${c.ink}">No act belongs to two apps</text>
</svg>
`);
