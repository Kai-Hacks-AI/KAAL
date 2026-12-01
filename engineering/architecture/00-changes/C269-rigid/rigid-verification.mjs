// Generates rigid-verification.svg. Every colour and typeface is read from the
// @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Geometry is in a 400 x 302 grid (proportions, not a required resolution):
// two columns (x 25 and 220), three rows (tops 20, 112, 204), ordinary boxes
// 155 x 52, Test Case 155 x 144 spanning the first two rows, gaps of 40.
// Usage: node rigid-verification.mjs <path-to-khai-cvi-package> > rigid-verification.svg
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node rigid-verification.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'], fs = t['font-size'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);

const S = 3.25;                                   // rendered pixels per grid unit
const px = (token, k = 1) => +((parseFloat(token) * k) / S).toFixed(3);
const V = { w: 400, h: 302 };
const L = 25, Rx = 220, BW = 155, BH = 52, rows = [20, 112, 204];
const TC = { x: L, y: rows[0], w: BW, h: 144 };
const box = { intent: { x: Rx, y: rows[0] }, req: { x: Rx, y: rows[1] }, arch: { x: Rx, y: rows[2] }, defect: { x: L, y: rows[2] } };
const sw = 1.5 / S;

const label = (x, y, text, fill) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${mono}" font-size="${px(fs.label, 1.3)}" letter-spacing="${px('2.4px')}" fill="${fill}">${text}</text>`;
const name = (x, y, text, fill) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${display}" font-size="${px(fs.heading)}" font-weight="${t['font-weight']['display-min']}" fill="${fill}">${text}</text>`;
const card = (b, n, tag) => `
  <rect x="${b.x}" y="${b.y}" width="${BW}" height="${BH}" rx="${1 / S * 3}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="${sw}"/>
  ${name(b.x + BW / 2, b.y + 25, n, c.ink)}
  ${label(b.x + BW / 2, b.y + 40, tag, c['ink-soft'])}`;
const struct = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.sea}" stroke-width="${2 / S}" marker-end="url(#a-struct)"/>`;
const verify = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.marsh}" stroke-width="${2 / S}" stroke-dasharray="${8 / S} ${6 / S}" marker-end="url(#a-verify)"/>`;
const mk = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${16 / S}" markerHeight="${16 / S}" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
const cx = Rx + BW / 2, tcx = L + BW / 2;
const ly = 284;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${V.w} ${V.h}" width="${V.w * S}" height="${V.h * S}" role="img" aria-labelledby="t d">
  <title id="t">RIGID verification model</title>
  <desc id="d">A Test Case verifies Intent, Requirements, Architecture and Defect. Requirements trace to Intent, Architecture traces to Requirements, and Architecture traces to Defect.</desc>
  <defs>${mk('a-verify', c.marsh)}${mk('a-struct', c.sea)}</defs>
  <rect width="${V.w}" height="${V.h}" fill="${c.paper}"/>
  <rect x="${TC.x}" y="${TC.y}" width="${TC.w}" height="${TC.h}" rx="${3 / S}" fill="${c.brick}" stroke="${c.brick}" stroke-width="${sw}"/>
  ${name(TC.x + TC.w / 2, TC.y + TC.h / 2 + 2, 'Test Case', c.paper)}
  ${label(TC.x + TC.w / 2, TC.y + TC.h / 2 + 17, 'VERIFIES', c.paper)}
  ${card(box.intent, 'Intent', 'WHY')}
  ${card(box.req, 'Requirements', 'WHAT')}
  ${card(box.arch, 'Architecture', 'WHERE')}
  ${card(box.defect, 'Defect', 'WHAT NOT')}
  ${verify(TC.x + TC.w, rows[0] + BH / 2, Rx, rows[0] + BH / 2)}
  ${verify(TC.x + TC.w, rows[1] + BH / 2, Rx, rows[1] + BH / 2)}
  ${verify(TC.x + TC.w, TC.y + TC.h, Rx, rows[2])}
  ${verify(tcx, TC.y + TC.h, tcx, rows[2])}
  ${struct(cx, rows[1], cx, rows[0] + BH)}
  ${struct(cx, rows[2], cx, rows[1] + BH)}
  ${struct(Rx, rows[2] + BH / 2, L + BW, rows[2] + BH / 2)}
  <g font-family="${mono}" font-size="${px(fs.label, 1.45)}" letter-spacing="${px('1.8px')}" fill="${c['ink-soft']}">
    <line x1="${L}" y1="${ly}" x2="${L + 18}" y2="${ly}" stroke="${c.sea}" stroke-width="${2 / S}" marker-end="url(#a-struct)"/>
    <text x="${L + 24}" y="${ly + 1.6}">STRUCTURE: TRACES</text>
    <line x1="${Rx - 30}" y1="${ly}" x2="${Rx - 12}" y2="${ly}" stroke="${c.marsh}" stroke-width="${2 / S}" stroke-dasharray="${8 / S} ${6 / S}" marker-end="url(#a-verify)"/>
    <text x="${Rx - 6}" y="${ly + 1.6}">VERIFICATION: TESTS</text>
  </g>
</svg>
`;
process.stdout.write(svg);
