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

// Grid (user units). Content spans x39 to x681 (642 wide). Four station columns, 4*147 + 3*18 = 642 (as A108).
const VB = { w: 720, h: 424 }, X0 = 39;
const COL = { w: 147, gap: 18 };
const STATIONS = ['Developing', 'Integrating', 'Promoting', 'Publishing'];      // conceptual stations (A108)
const cols = STATIONS.map((s, i) => ({ s, x: X0 + i * (COL.w + COL.gap) }));
const HEAD = { y: 24, h: 48 };
// Lifecycle moments (A106) in a strip of their own, across Developing and Integrating (domains, not stations);
// Promotion is the separate common lifecycle, drawn over Promoting.
const CHIP = { y: 88, h: 28, gap: 9 };
const CHIPS = [['PLAN', 54], ['DO', 44], ['CHECK', 58], ['RUBICON', 70], ['ACT', 50]];
let cx = X0; const chips = CHIPS.map(([s, w]) => { const r = { s, x: cx, w }; cx += w + CHIP.gap; return r; });
const act = chips[4];
const APP = { h: 72 };
const dispatcher = { y: 136, x: cols[2].x, w: COL.w };
const inspector = { y: 232, x: cols[1].x, w: cols[2].x + COL.w - cols[1].x };    // Integrating and Promoting
const approver = { y: 328, x: cols[2].x, w: COL.w };

const label = (x, y, w, s, fill) => `<text x="${x + w / 2}" y="${y + 17}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const name = (x, y, w, h, s, size, fill, dy) => `<text x="${x + w / 2}" y="${y + h / 2 + dy}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const box = (x, y, w, h, s, size, ctx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>
  ${ctx ? label(x, y, w, ctx, c['ink-soft']) + '\n  ' : ''}${name(x, y, w, h, s, size, c.ink, ctx ? 8 : 0)}`;
const chipEl = ({ s, x, w }) => `<rect x="${x}" y="${CHIP.y}" width="${w}" height="${CHIP.h}" fill="${c.paper}" stroke="${s === 'RUBICON' ? c.brick : c.sea}" stroke-width="1"/>
  <text x="${x + w / 2}" y="${CHIP.y + CHIP.h / 2}" text-anchor="middle" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${c['ink-soft']}">${s}</text>`;
const promo = { s: 'PROMOTION', x: cols[2].x, w: COL.w };

const marker = (id, fill) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${fill}"/></marker>`;
const line = (x1, y1, x2, y2, stroke, id, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1.5"${dash ? ` stroke-dasharray="${dash}"` : ''} marker-end="url(#${id})"/>`;
const dx = cols[2].x + COL.w / 2;

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">Apps and roles: the Dispatcher, Inspector and Approver across the stations</title>
  <desc id="d">Four station boxes across the top: Developing, Integrating, Promoting and Publishing. Below them a lifecycle strip with the chips PLAN, DO, CHECK, RUBICON and ACT across Developing and Integrating, and a PROMOTION chip under Promoting. Below, three app boxes. The Dispatcher, labelled RAISES PROMOTION, sits under Promoting and is reached by a dashed Marsh arrow from the ACT chip. The Inspector, labelled SIGNS VERDICTS, spans Integrating and Promoting and is reached by a dashed Marsh arrow from the Dispatcher. The Approver, labelled APPROVES SYNC, sits under Promoting and is reached by a solid Sea arrow from the Inspector. Developing and Publishing carry no app.</desc>
  <defs>${marker('a-sea', c.sea)}${marker('a-marsh', c.marsh)}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${cols.map(({ s, x }) => box(x, HEAD.y, COL.w, HEAD.h, s, 20)).join('\n  ')}
  ${chips.map(chipEl).join('\n  ')}
  ${chipEl(promo)}
  ${line(act.x + act.w / 2, CHIP.y + CHIP.h, dispatcher.x, dispatcher.y + APP.h / 2, c.marsh, 'a-marsh', '6 4')}
  ${box(dispatcher.x, dispatcher.y, dispatcher.w, APP.h, 'Dispatcher', 22, 'RAISES PROMOTION')}
  ${line(dx, dispatcher.y + APP.h, dx, inspector.y, c.marsh, 'a-marsh', '6 4')}
  ${box(inspector.x, inspector.y, inspector.w, APP.h, 'Inspector', 22, 'SIGNS VERDICTS')}
  ${line(dx, inspector.y + APP.h, dx, approver.y, c.sea, 'a-sea')}
  ${box(approver.x, approver.y, approver.w, APP.h, 'Approver', 22, 'APPROVES SYNC')}
</svg>
`);
