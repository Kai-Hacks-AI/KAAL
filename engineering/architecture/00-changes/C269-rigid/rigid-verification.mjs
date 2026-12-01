// Generates rigid-verification.svg. Every colour and typeface is read from the
// @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node rigid-verification.mjs <path-to-khai-cvi-package> > rigid-verification.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node rigid-verification.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), body = stack(f.body), mono = stack(f.mono);

const W = 1300, H = 840;
const R = { x: 800, w: 400, h: 110 };            // right column
const rows = { intent: 60, req: 290, arch: 520 };
const TC = { x: 80, y: 60, w: 340, h: 340 };    // Test Case spans Intent and Requirements
const DF = { x: 80, y: 520, w: 340, h: 110 };   // Defect, aligned with Architecture

const box = (x, y, w, h, name, tag, o = {}) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${o.fill ?? c['paper-warm']}" stroke="${o.stroke ?? c.sea}" stroke-width="1.5"/>
  <text x="${x + w / 2}" y="${y + h / 2 - 12}" text-anchor="middle" font-family="${mono}" font-size="${t['font-size'].label}" letter-spacing="2.4" fill="${o.tag ?? c['ink-soft']}">${tag}</text>
  <text x="${x + w / 2}" y="${y + h / 2 + 22}" text-anchor="middle" font-family="${display}" font-size="${t['font-size'].heading}" font-weight="${t['font-weight']['display-min']}" fill="${o.ink ?? c.ink}">${name}</text>`;
const line = (x1, y1, x2, y2, kind) => kind === 'verify'
  ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.marsh}" stroke-width="2" stroke-dasharray="8 6" marker-end="url(#a-verify)"/>`
  : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.sea}" stroke-width="2" marker-end="url(#a-struct)"/>`;
const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
const rx = R.x, cx = R.x + R.w / 2, rb = (k) => rows[k] + R.h;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">RIGID verification model</title>
  <desc id="d">A Test Case verifies Intent, Requirements and Architecture. Intent, Requirements and Architecture are related structurally. A Defect, what not, sits below the Test Case, aligned with Architecture.</desc>
  <defs>${mk('a-verify', c.marsh)}${mk('a-struct', c.sea)}</defs>
  <rect width="${W}" height="${H}" fill="${c.paper}"/>
  ${box(TC.x, TC.y, TC.w, TC.h, 'Test Case', 'VERIFIES', { fill: c.brick, stroke: c.brick, ink: c.paper, tag: c.paper })}
  ${box(rx, rows.intent, R.w, R.h, 'Intent', 'WHY')}
  ${box(rx, rows.req, R.w, R.h, 'Requirements', 'WHAT')}
  ${box(rx, rows.arch, R.w, R.h, 'Architecture', 'WHERE')}
  ${box(DF.x, DF.y, DF.w, DF.h, 'Defect', 'WHAT NOT')}
  ${line(TC.x + TC.w, rows.intent + R.h / 2, rx - 2, rows.intent + R.h / 2, 'verify')}
  ${line(TC.x + TC.w, rows.req + R.h / 2, rx - 2, rows.req + R.h / 2, 'verify')}
  ${line(TC.x + TC.w, TC.y + TC.h, rx - 2, rows.arch + 15, 'verify')}
  ${line(TC.x + TC.w / 2, TC.y + TC.h, TC.x + TC.w / 2, DF.y - 2, 'verify')}
  ${line(cx, rows.req, cx, rb('intent') + 2, 'struct')}
  ${line(cx, rows.arch, cx, rb('req') + 2, 'struct')}
  ${line(rx - 2, rows.arch + 55, DF.x + DF.w + 2, rows.arch + 55, 'struct')}
  <g transform="translate(80 740)" font-family="${mono}" font-size="${t['font-size'].label}" letter-spacing="1.8" fill="${c['ink-soft']}">
    <line x1="0" y1="0" x2="56" y2="0" stroke="${c.sea}" stroke-width="2" marker-end="url(#a-struct)"/>
    <text x="72" y="4">STRUCTURE: TRACES TO</text>
    <line x1="0" y1="32" x2="56" y2="32" stroke="${c.marsh}" stroke-width="2" stroke-dasharray="8 6" marker-end="url(#a-verify)"/>
    <text x="72" y="36">VERIFICATION: PROVES</text>
  </g>
</svg>
`;
process.stdout.write(svg);
