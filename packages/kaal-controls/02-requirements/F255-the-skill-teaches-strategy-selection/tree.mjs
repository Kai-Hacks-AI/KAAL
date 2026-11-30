// Shared by the Cases of controls/F255: reads the strategy-selection diagram. Not a Case.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const skill = join(pkg, 'skills/kaal-controls');
export const refs = join(skill, 'references');
export const TYPES = ['directive', 'preventive', 'detective', 'corrective'];
export const STRATEGIES = { ratchet: 'modes.md', drift: 'drift.md', mergeroute: 'merge-route.md', trustedsteps: 'trusted-steps.md' };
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
// The diagram argues from what is controlled: a subject leads to a strategy, and a strategy leads on to the types of control that can follow it.
export const typesOf = (edges, strategy) => TYPES.filter((t) => reach(edges, strategy).has(t));
const TYPE_WORDS = /\b(directive|preventive|detective|corrective)\b/i;
const RESPONSE_WORDS = /\b(prevent|prevents|detect|detects|correct|corrects|block|blocks|stop|stops|reveal|reveals|restore|restores)\b/i;
const norm = (x) => x.trim().replace(/\s+/g, '').toLowerCase();
// Every fault of the diagram and its scenarios, as a list of sentences. An empty list is a diagram that argues from what is controlled.
export function problems(text) {
  const t = parseTree(text);
  if (t.error) return [t.error];
  const { labels, edges } = t;
  const out = [];
  const label = (id) => labels.get(id) ?? '';
  const solid = edges.filter((e) => !e.dotted);
  if (!/^What do you want to control$/.test(label('start'))) out.push('start is not labelled "What do you want to control"');
  const subjects = solid.filter((e) => e.from === 'start').map((e) => e.to);
  const isStrategy = (n) => n in STRATEGIES;
  const isOutlet = (n) => /^out[a-z]+$/.test(n);
  if (subjects.length < 4) out.push('start leads to fewer than four subjects');
  for (const s of subjects) {
    const l = label(s);
    if (isStrategy(s) || TYPES.includes(s) || isOutlet(s) || s === 'intent') out.push(`start leads straight to ${s}, not to a subject`);
    if (!/\s/.test(l) || l.length > 70 || /[.!]/.test(l)) out.push(`the subject ${s} is not a short plain question`);
    if (TYPE_WORDS.test(l)) out.push(`the subject ${s} names a type`);
    if (RESPONSE_WORDS.test(l)) out.push(`the subject ${s} names a response`);
    if (edges.some((e) => e.to === s && e.from !== 'start')) out.push(`the subject ${s} has another way in`);
    if (!solid.some((e) => e.from === s && (isStrategy(e.to) || e.to === 'directive' || isOutlet(e.to)))) out.push(`the subject ${s} leads nowhere`);
  }
  for (const n of labels.keys()) if (!(n === 'start' || subjects.includes(n) || isStrategy(n) || TYPES.includes(n) || isOutlet(n) || n === 'intent')) out.push(`the node ${n} is of no known kind`);
  for (const s of Object.keys(STRATEGIES)) {
    if (!solid.some((e) => subjects.includes(e.from) && e.to === s)) out.push(`no subject leads to the strategy ${s}`);
    if (typesOf(edges, s).length === 0) out.push(`the strategy ${s} leads to no type`);
  }
  for (const ty of TYPES) if ([...reach(edges, ty, { dotted: true })].some((n) => isStrategy(n) || subjects.includes(n))) out.push(`the type ${ty} leads on to a strategy or a subject`);
  if (!solid.some((e) => subjects.includes(e.from) && e.to === 'directive')) out.push('no subject leads to the directive type');
  if (!solid.some((e) => e.from === 'directive' && e.to === 'intent')) out.push('the directive type does not lead to the Intent');
  for (const e of edges.filter((x) => x.dotted)) if (!(isStrategy(e.from) && isStrategy(e.to))) out.push(`a dotted edge joins ${e.from} and ${e.to}, which are not both strategies`);
  const all = reach(edges, 'start', { dotted: true });
  for (const n of labels.keys()) if (!all.has(n)) out.push(`${n} is not reachable from start`);
  // scenarios
  const scen = section(text, 'Scenarios');
  if (!scen) return [...out, 'no section "## Scenarios"'];
  const rows = scen.split('\n').filter((l) => l.startsWith('|')).slice(2).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  if (!/^\|\s*Subject\s*\|\s*Situation\s*\|\s*Type\s*\|\s*Strategies\s*\|$/.test(scen.split('\n')[0])) out.push('Scenarios has not the columns Subject, Situation, Type and Strategies');
  const bySubject = new Map(subjects.map((s) => [label(s), s]));
  const used = new Set();
  let two = false;
  for (const r of rows) {
    if (r.length !== 4) { out.push('a scenario row has not four columns'); continue; }
    const [subject, , type, strategies] = r;
    const sid = bySubject.get(subject);
    if (!sid) { out.push(`a scenario names the subject "${subject}", which is not in the diagram`); continue; }
    bySubject.set(`seen:${sid}`, true);
    const ss = norm(strategies) === 'none' ? [] : strategies.split(',').map(norm);
    if (type !== 'none' && !TYPES.includes(type)) out.push(`a scenario names the type "${type}"`);
    if (ss.length === 0) { if (type !== 'none' && type !== 'directive') out.push(`a scenario with no strategy names the type "${type}"`); continue; }
    if (ss.length > 1) two = true;
    for (const s of ss) {
      if (!isStrategy(s)) { out.push(`a scenario names the strategy "${s}"`); continue; }
      used.add(s);
      const fed = solid.some((e) => e.from === sid && e.to === s) || ss.some((o) => o !== s && edges.some((e) => e.dotted && e.from === o && e.to === s) && solid.some((e) => e.from === sid && e.to === o));
      if (!fed) out.push(`the subject "${subject}" does not lead to ${s}`);
      const typed = reach(edges, s).has(type) || ss.some((o) => o !== s && edges.some((e) => e.dotted && e.from === o && e.to === s) && reach(edges, o).has(type));
      if (!typed) out.push(`the diagram does not lead from ${s} to ${type}`);
    }
  }
  for (const s of subjects) if (!bySubject.get(`seen:${s}`)) out.push(`the subject "${label(s)}" has no scenario`);
  if (!used.has('ratchet') || !used.has('drift')) out.push('the scenarios do not cover ratchet and drift');
  if (!two) out.push('no scenario uses two strategies');
  return out;
}
export const read = (path) => readFileSync(path, 'utf8');
export const section = (text, name) => { const p = text.split(new RegExp(`^## ${name}$`, 'm')); return p.length === 2 ? p[1].split(/^## /m)[0].trim() : null; };
