// Shared by the Cases of controls/F255: reads the strategy-selection diagram. Not a Case.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const skill = join(pkg, 'skills/kaal-controls');
export const refs = join(skill, 'references');
export const TYPES = ['directive', 'preventive', 'detective', 'corrective'];
export const STRATEGIES = { ratchet: 'modes.md', drift: 'drift.md', allowedred: 'tdd.md', mergeroute: 'merge-route.md', trustedsteps: 'trusted-steps.md' };
// The portability contract: no particular control, record or place of this repository is needed to select or apply a strategy. Platform terms may explain or exemplify.
export const NOT_PORTABLE = /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai/;
const NODE = '(\\w+)(?:\\[([^\\]]*)\\]|\\{([^}]*)\\}|\\(\\[([^\\]]*)\\]\\))?';
const EDGE = new RegExp(`^\\s*${NODE}\\s*(-->|-\\.->)(?:\\|([^|]*)\\|)?\\s*${NODE}\\s*$`);
export function parseTree(text) {
  const blocks = [...text.matchAll(/```mermaid\n([\s\S]*?)```/g)];
  if (blocks.length !== 1) return { error: `${blocks.length} mermaid blocks, not one` };
  const lines = blocks[0][1].split('\n').filter((l) => l.trim());
  if (lines[0].trim() !== 'flowchart TD') return { error: 'the diagram is not a flowchart TD' };
  const labels = new Map();
  const edges = [];
  for (const line of lines.slice(1)) {
    const m = EDGE.exec(line);
    if (!m) return { error: `an unreadable diagram line: ${line.trim()}` };
    const [, a, a1, a2, a3, kind, edgeLabel, b, b1, b2, b3] = m;
    for (const [id, l] of [[a, a1 ?? a2 ?? a3], [b, b1 ?? b2 ?? b3]]) { if (l !== undefined) labels.set(id, l); else if (!labels.has(id)) labels.set(id, undefined); }
    edges.push({ from: a, to: b, dotted: kind === '-.->', label: edgeLabel });
  }
  return { labels, edges };
}
export const reach = (edges, from, { dotted = false } = {}) => {
  const seen = new Set([from]);
  const todo = [from];
  while (todo.length) { const n = todo.pop(); for (const e of edges) if (e.from === n && (dotted || !e.dotted) && !seen.has(e.to)) { seen.add(e.to); todo.push(e.to); } }
  return seen;
};
export const typesOf = (edges, strategy) => TYPES.filter((t) => reach(edges, t).has(strategy));
export const read = (path) => readFileSync(path, 'utf8');
export const section = (text, name) => { const p = text.split(new RegExp(`^## ${name}$`, 'm')); return p.length === 2 ? p[1].split(/^## /m)[0].trim() : null; };
