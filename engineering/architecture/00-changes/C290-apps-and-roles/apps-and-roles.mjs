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
const VB = { w: 720, h: 496 }, X0 = 39, COL = { w: 190, gap: 18 }, PADX = 18;
const CONSUMER = { y: 24, h: 52 };
const CTL = { y: 108, h: 280 };   // Controls own the apps: the apps are drawn inside this container
const APP = { y: 168, h: 132 };
const HOST = { y: 416, h: 52 };
const GATE = { r: 26, cy: 342 };   // each app's ALLOW, given by Controls
const FULL = 642;   // the width of every band; the apps sit inside Controls with PADX each side
// The app is clean on its own; a consumer wires it up (wiring, controls). It uses mechanics only through Hosting, has a strategy per scope (the check)
// and expects its controls to be wired up to execute it. One app serves many contexts, with one workflow per context (the Approver could approve ten different things).
// Controls own the three apps (ownership, Owner ruling) and the apps sit inside Controls. No-act-belongs-to-two-apps stays a requirement of the record (T2094), not a drawn band.
// Each app is assigned a job and acts only when the controls that govern that job give the go (Controls govern, A108).
// Kind of authority and kind of act. The acts are platform-neutral (approve work, attest work, dispatch work); every GitHub mechanic is Hosting's. The three jobs are disjoint: no act belongs to two apps (A230 relations, T2094).
const APPS = [
  { name: 'Approve', authority: 'CONSENTS', act: 'approves work' },
  { name: 'Inspect', authority: 'ATTESTS', act: 'inspects work' },
  { name: 'Dispatch', authority: 'INITIATES', act: 'dispatches work' },
].map((a, i) => ({ ...a, x: X0 + PADX + i * (COL.w + COL.gap) }));

const mid = (x) => x + COL.w / 2;
const mono11 = (x, y, s, fill) => `<text x="${mid(x)}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${mid(x)}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const rect = (x, y, h, fill, stroke) => `<rect x="${x}" y="${y}" width="${COL.w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
const band = (y, h, ctx, nm, fill) => `<rect x="${X0}" y="${y}" width="${FULL}" height="${h}" fill="${fill}" stroke="${c.sea}" stroke-width="1"/>
  <text x="${X0 + 321}" y="${y + 14}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${c['ink-soft']}">${ctx}</text>
  <text x="${X0 + 321}" y="${y + 35}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="22" font-weight="${W}" fill="${c.ink}">${nm}</text>`;
const up = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;
const wire = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5" stroke-dasharray="2 3"/>`;
const gate = (x) => `<path d="M${x} ${GATE.cy - GATE.r} L${x + GATE.r} ${GATE.cy} L${x} ${GATE.cy + GATE.r} L${x - GATE.r} ${GATE.cy} Z" fill="${c.brick}"/>\n  <text x="${x}" y="${GATE.cy + 2}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${c.paper}">ALLOW</text>`;
const arrow = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;
const marker = (id, fill) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${fill}"/></marker>`;

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">The AID apps: what each is for</title>
  <desc id="d">Three equal actor-strategy boxes in a row, in the order of the mnemonic: Approve, Inspect, Dispatch (concrete apps are realizations of these). Each carries a centred authority label above its name and a short act below it: Approve CONSENTS and approves work, Inspect ATTESTS and inspects work, Dispatch INITIATES and dispatches work. Across the top, a band labelled POLICY, COMPOSITION and WIRING and named Consumer, with an arrow down to a larger band labelled GOVERNANCE and named Controls, which contains the three apps: Controls own the apps. All arrows point upward and mean enables, or provides interface: Hosting enables each app with mechanics, Controls enable each app with the go (an ALLOW diamond), and each app enables the consumer's workflow. The consumer's wiring is configuration, a dashed line without an arrowhead from the Consumer into Controls. Each app carries a bottom label WORKFLOW PER CONTEXT. A band labelled MECHANICS and named Hosting sits at the bottom: an app uses mechanics only through Hosting.</desc>
  <defs>${marker('a-sea', c.sea)}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${band(CONSUMER.y, CONSUMER.h, 'POLICY · COMPOSITION · WIRING', 'Consumer', c['paper-warm'])}
  ${wire(X0 + 321, CONSUMER.y + CONSUMER.h, CTL.y)}
  ${band(CTL.y, CTL.h, 'GOVERNANCE', 'Controls', c.paper)}
  ${APPS.map((a) => `${rect(a.x, APP.y, APP.h, c['paper-warm'], c.sea)}
  ${mono11(a.x, APP.y + 17, a.authority, c['ink-soft'])}
  ${disp(a.x, APP.y + 56, a.name, 24, c.ink)}
  ${disp(a.x, APP.y + 90, a.act, 16, c['ink-soft'])}
  ${mono11(a.x, APP.y + 118, 'WORKFLOW PER CONTEXT', c['ink-soft'])}
  ${up(a.x + 30, HOST.y, APP.y + APP.h)}
  ${gate(mid(a.x))}
  ${up(mid(a.x), GATE.cy - GATE.r, APP.y + APP.h)}
  ${up(a.x + COL.w - 30, APP.y, CONSUMER.y + CONSUMER.h)}
`).join('\n  ')}
  ${band(HOST.y, HOST.h, 'MECHANICS', 'Hosting', c['paper-warm'])}
</svg>
`);
