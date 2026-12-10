// Generates the AID common Job model diagram (A239). Colours and type families are read from the @kaihacksai/khai-cvi package (tokens.json); nothing is copied into KAAL.
// Usage: node job-model.mjs <khai-cvi package dir> > job-model.svg
// Layout: two columns of equal boxes on a grid, the horizontal gap half a box wide. EXECUTION (left): Actor, Job Run, Job Report. DEFINITION (right): Job Template, Job Definition.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) { console.error('usage: node job-model.mjs <khai-cvi package dir>'); process.exit(2); }
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const c = t.color, f = t['font-family'];
const stack = (a) => a.map((n) => (n.includes(' ') ? `'${n}'` : n)).join(', ');
const display = stack(f.display), mono = stack(f.mono);
const W = t['font-weight']['display-min'];

const BW = 150, BH = 60, GAP = BW / 2, ROW = 104, PAD = 20, TOP = 30, M = 20;
const colX = [M + PAD, M + PAD + BW + GAP];
const rowY = (r) => M + TOP + r * ROW;
const groups = [
  { label: 'EXECUTION', x: M, y: M, w: BW + 2 * PAD, h: TOP + 2 * ROW + BH + PAD },
  { label: 'DEFINITION', x: colX[1] - PAD, y: M, w: BW + 2 * PAD, h: TOP + ROW + BH + PAD },
];
const boxes = [
  { id: 'actor', ctx: 'AID', name: 'Actor', col: 0, row: 0, focal: true },
  { id: 'run', ctx: 'COMMISSIONED', name: 'Job Run', col: 0, row: 1 },
  { id: 'report', ctx: 'RETURNED', name: 'Job Report', col: 0, row: 2 },
  { id: 'template', ctx: 'PER ACTOR', name: 'Job Template', col: 1, row: 0 },
  { id: 'definition', ctx: 'CONSUMER', name: 'Job Definition', col: 1, row: 1 },
];
const B = Object.fromEntries(boxes.map((b) => [b.id, { ...b, x: colX[b.col], y: rowY(b.row) }]));
const VB = { w: colX[1] + BW + PAD + M, h: groups[0].y + groups[0].h + M };

const mono11 = (x, y, s, fill, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="central" font-family="${mono}" font-size="11" letter-spacing="1.2" fill="${fill}">${s}</text>`;
const disp = (x, y, s, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="${display}" font-size="${size}" font-weight="${W}" fill="${fill}">${s}</text>`;
const marker = `<marker id="a-sea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c.sea}"/></marker>`;
const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.sea}" stroke-width="1.5" marker-end="url(#a-sea)"/>`;
const box = (b) => {
  const fill = b.focal ? c.brick : c.paper, ink = b.focal ? c.paper : c.ink, soft = b.focal ? c.paper : c['ink-soft'];
  return `<rect x="${b.x}" y="${b.y}" width="${BW}" height="${BH}" fill="${fill}" stroke="${c.sea}" stroke-width="1"/>
  ${mono11(b.x + BW / 2, b.y + 14, b.ctx, soft)}
  ${disp(b.x + BW / 2, b.y + 38, b.name, 18, ink)}`;
};
const cy = (b) => b.y + BH / 2, cx = (b) => b.x + BW / 2;
const right = (b) => b.x + BW, bottom = (b) => b.y + BH;
// Straight, centred connectors between box edges; the label sits above a horizontal line and to the right of a vertical one.
const arrows = [
  { from: 'actor', to: 'template', label: '1:n', d: () => [right(B.actor), cy(B.actor), B.template.x, cy(B.template)], h: true },
  { from: 'template', to: 'definition', label: '1:n', d: () => [cx(B.template), bottom(B.template), cx(B.definition), B.definition.y], h: false },
  { from: 'definition', to: 'run', label: '1:n', d: () => [B.definition.x, cy(B.definition), right(B.run), cy(B.run)], h: true },
  { from: 'actor', to: 'run', label: 'performs', d: () => [cx(B.actor), bottom(B.actor), cx(B.run), B.run.y], h: false },
  { from: 'run', to: 'report', label: 'returns', d: () => [cx(B.run), bottom(B.run), cx(B.report), B.report.y], h: false },
];
const art = arrows.map((a) => {
  const [x1, y1, x2, y2] = a.d();
  const lab = a.h ? mono11((x1 + x2) / 2, y1 - 9, a.label, c['ink-soft']) : mono11(x1 + 8, (y1 + y2) / 2, a.label, c['ink-soft'], 'start');
  return `${line(x1, y1, x2, y2)}\n  ${lab}`;
}).join('\n  ');

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB.w} ${VB.h}" width="${VB.w * 2}" height="${VB.h * 2}" role="img" aria-labelledby="t d">
  <title id="t">AID common Job model</title>
  <desc id="d">Two columns. On the left a shaded EXECUTION group holds the Actor, the Job Run and the Job Report, one above the other. On the right a shaded DEFINITION group holds the Job Template above the Job Definition. The Actor provides Job Templates (1 to n). Each Job Template is specialized by the consumer into Job Definitions (1 to n). Each Job Definition is commissioned as Job Runs (1 to n), drawn right to left. The Actor performs the Job Run, and the Job Run returns the Job Report.</desc>
  <defs>${marker}</defs>
  <rect width="${VB.w}" height="${VB.h}" fill="${c.paper}"/>
  ${groups.map((g) => `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" fill="${c['paper-warm']}" stroke="${c.sea}" stroke-width="1"/>\n  ${mono11(g.x + g.w / 2, g.y + 12, g.label, c['ink-soft'])}`).join('\n  ')}
  ${boxes.map((b) => box(B[b.id])).join('\n  ')}
  ${art}
</svg>
`);
