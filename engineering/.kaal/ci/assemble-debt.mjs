// Engineering CI (CHG10): assemble the planned debt, one rule per open Change of a package. Content only, nothing is judged here.
//   node assemble-debt.mjs <package-dir>
// Prints {"changes":[{change,strategy,phase,rule:{schema,kind,phase,planned}}]}; exit 0 assembled, 2 UNKNOWN (a Change without a strategy or phase), 3 ERROR (usage, no folder).
// Strategy and phase belong to CHANGES. Until CHANGES lists them, the front matter of the Change's plan.md stands in for its output; they are never guessed from other files.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const STRATEGIES = ['standard', 'normal', 'emergency'];
const PHASES = ['plan', 'do'];

function front(file) {
  const m = /^(?:\/\*)?---\r?\n([\s\S]*?)\r?\n---(?:\*\/)?/.exec(readFileSync(file, 'utf8'));
  const out = {};
  if (!m) return out;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const list = /^\[(.*)\]$/.exec(kv[2].trim());
    out[kv[1]] = list ? list[1].split(',').map((s) => s.trim()).filter(Boolean) : kv[2].trim();
  }
  return out;
}

function walk(dir, found = []) {
  for (const name of readdirSync(dir).sort()) {
    if (name === 'node_modules' || name === 'dist' || name === '.git') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, found); else found.push(p);
  }
  return found;
}

const dir = process.argv[2];
if (!dir || !existsSync(dir) || !statSync(dir).isDirectory()) { console.error('usage: assemble-debt.mjs <package-dir>'); process.exit(3); }

const cases = walk(dir).filter((f) => /\.test\.ts$/.test(f)).map(front).filter((f) => f.guid);
const changesDir = join(dir, '02-changes');
const changes = [];
let unknown = false;
for (const name of existsSync(changesDir) ? readdirSync(changesDir).sort() : []) {
  const root = join(changesDir, name);
  if (!statSync(root).isDirectory() || !existsSync(join(root, 'plan.md'))) continue;
  const plan = front(join(root, 'plan.md'));
  const id = typeof plan.id === 'string' && plan.id ? plan.id : name;
  if (!STRATEGIES.includes(plan.strategy) || !PHASES.includes(plan.phase)) {
    console.error(`UNKNOWN: ${id} has no known strategy and phase; CHANGES supplies them`);
    unknown = true;
    continue;
  }
  const declared = new Set();
  for (const sub of ['gaps', 'blocks']) {
    const d = join(root, sub);
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d).sort()) {
      if (!f.endsWith('.md')) continue;
      const r = front(join(d, f));
      if (r.guid) declared.add(r.guid);
      for (const t of Array.isArray(r.targets) ? r.targets : []) declared.add(t);
    }
  }
  const planned = plan.strategy === 'normal'
    ? cases.filter((c) => (Array.isArray(c.verifies) ? c.verifies : []).some((g) => declared.has(g))).map((c) => c.guid)
    : [];
  changes.push({ change: id, strategy: plan.strategy, phase: plan.phase, rule: { schema: 'kaal-controls/debt@1', kind: 'planned', phase: plan.phase, planned: [...new Set(planned)].sort() } });
}
if (unknown) process.exit(2);
console.log(JSON.stringify({ changes }, null, 2));
