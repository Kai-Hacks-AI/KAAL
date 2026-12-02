#!/usr/bin/env node
// known-defects: derive each Defect's state from the Test Cases that point at it, as Controls derive a status from the Cases of a control.
// A Defect holds no state. Edges run from a Case to a Defect (the Case's first line `// Case <id> tests: <defect id>`).
// A record is { case, run, revision, outcome, complete }, outcome GREEN, RED or UNKNOWN as a Case runner reports it, and `complete` the runner's own
// statement that the run observed everything that should count. A GREEN without `complete: true` is UNKNOWN. The runner is Testing's; nothing here runs a Case.
import { list, readFile, kind } from '@kaihacksai/kaal-hosting';
import { join } from 'node:path';

const DEFECT = /^[a-z][a-z0-9-]*\/D[1-9][0-9]*$/;
const OUTCOMES = new Set(['GREEN', 'RED', 'UNKNOWN']);

/** What one Case shows at `revision`: RED if any applicable run is RED, GREEN if every applicable run is GREEN, otherwise UNKNOWN. */
function caseOutcome(id, records, revision) {
  const mine = records.filter((r) => r.case === id && r.revision === revision);
  const o = mine.map((r) => (!OUTCOMES.has(r.outcome) || (r.outcome === 'GREEN' && r.complete !== true) ? 'UNKNOWN' : r.outcome));
  return o.includes('RED') ? 'RED' : o.length && o.every((x) => x === 'GREEN') ? 'GREEN' : 'UNKNOWN';
}

/**
 * The derived state of a Defect, from the Cases that point at it, at one revision.
 * confirmed: some applicable Case is RED, even if every other Case is UNKNOWN. answered: it has Cases, every applicable Case is GREEN with
 * complete evidence. Otherwise unknown: no Case, or a stale, missing, incomplete or UNKNOWN result. UNKNOWN is never RED and never GREEN.
 */
export function judgeDefect(defect, cases, records = [], revision) {
  const o = cases.map((c) => caseOutcome(c, records, revision));
  const state = o.includes('RED') ? 'confirmed' : o.length && o.every((x) => x === 'GREEN') ? 'answered' : 'unknown';
  return { id: defect, state, cases: cases.map((c, i) => ({ case: c, outcome: o[i] })) };
}

/**
 * Defect records, the Architecture elements that address them, and the Cases that point at a Defect, read from the locations the caller hands over.
 * `places` is a list of { context, defects, architecture, cases }: `context` names the place a Defect was found, `defects` is the folder holding its
 * Defect records, `architecture` the folders holding its Architecture elements, and `cases` the folders holding its Test Cases. This script knows no layout.
 * A Defect record is authoritative: the inventory is every record found, and there is no second list of them.
 * A location that is handed over but cannot be discovered (missing, not a folder, unreadable) is not an empty one: it is recorded in `incomplete`
 * as { context, role, path, reason }, and an empty folder that exists is a verified empty answer. A place that hands over no location of a role owns that scope.
 */
export async function readTree(places, host = { list, readFile, kind }) {
  const defects = new Map(); // id -> { context }
  const addressedBy = new Map(); // defect id -> [contexts of the Architecture elements that address it]
  const pointing = new Map(); // defect id -> [case ids]
  const caseFile = new Map(); // case id -> the base name of the file that holds it
  const incomplete = []; // locations handed over that could not be discovered
  // Every file under a folder, read as text through Hosting alone (`host` is that seam). A folder that is missing, is not a folder or cannot be listed
  // is recorded as incomplete discovery; only an existing folder with no file is empty.
  const files = async (context, role, dir, test) => {
    const out = [];
    let entries;
    try {
      const k = await host.kind(dir);
      if (k !== 'directory') { incomplete.push({ context, role, path: dir, reason: k === 'missing' ? 'missing' : 'not a folder' }); return out; }
      entries = await host.list(dir, { skip: ['node_modules', '.git'], links: 'skip' });
    } catch (e) { incomplete.push({ context, role, path: dir, reason: e.code ?? 'unreadable' }); return out; }
    // A file that cannot be read is incomplete discovery of that file alone: every file read before and after it is kept.
    for (const e of entries) if (e.kind === 'file' && test(e.path)) {
      try { out.push([e.path, (await host.readFile(join(dir, e.path))).toString('utf8')]); } catch (err) { incomplete.push({ context, role, path: join(dir, e.path), reason: err.code ?? 'unreadable' }); }
    }
    return out;
  };
  const base = (p) => p.slice(p.lastIndexOf('/') + 1);
  for (const { context, defects: dir, architecture = [], cases = [] } of places) {
    for (const [, t] of dir ? await files(context, 'defects', dir, (p) => p.endsWith('.md')) : []) {
      const id = t.match(/^id:\s*(\S+)\s*$/m)?.[1];
      if (id && DEFECT.test(id)) defects.set(id, { context });
    }
    for (const a of architecture) for (const [, t] of await files(context, 'architecture', a, (p) => p.endsWith('.md'))) {
      const l = t.match(/^addresses:\s*\[(.*)\]\s*$/m)?.[1] ?? ''; // the Architecture —addresses→ Defect relationship
      for (const id of l.split(',').map((x) => x.trim()).filter((x) => DEFECT.test(x))) { const c = addressedBy.get(id) ?? addressedBy.set(id, []).get(id); if (!c.includes(context)) c.push(context); }
    }
    for (const c of cases) for (const [p, t] of await files(context, 'cases', c, (p) => /^T\d+\.(red|test)\.mjs$/.test(base(p)))) {
      const h = /^\/\/ Case (\S+) tests: (.*)$/.exec(t.split('\n')[0]);
      if (h) caseFile.set(h[1], base(p));
      if (h) for (const d of h[2].split(',').map((x) => x.trim()).filter((x) => DEFECT.test(x))) (pointing.get(d) ?? pointing.set(d, []).get(d)).push(h[1]);
    }
  }
  return { defects, addressedBy, pointing, caseFile, incomplete };
}

/**
 * The state of one Defect over a discovered tree. While any location handed over could not be discovered, a Case may be missing from the inventory,
 * so nothing is answered from the Cases found: `answered` becomes `unknown`. A Case found RED still confirms, which needs no complete inventory.
 */
function judge(tree, id, records, revision) {
  const j = judgeDefect(id, tree.pointing.get(id) ?? [], records, revision);
  return tree.incomplete.length && j.state === 'answered' ? { ...j, state: 'unknown' } : j;
}

/** The lines that say discovery was incomplete: `incomplete <role> <path> (<reason>)`, none when every location was discovered. */
export function incompleteLines(tree) {
  return tree.incomplete.map((i) => `incomplete ${i.role} ${i.path} (${i.reason})`);
}

/** One line per Defect record, `<state> <defect>`, then one indented `<case> <outcome>` line per Case that points at it. */
export function report(tree, records, revision) {
  const out = [];
  for (const [id] of [...tree.defects].sort()) {
    const j = judge(tree, id, records, revision);
    out.push(`${j.state} ${id}`);
    for (const c of j.cases) out.push(`  ${c.case} ${c.outcome}`); // each Case's own outcome stays beside the derived state
  }
  return [...out, ...incompleteLines(tree)];
}

/**
 * The unresolved inventory, an input to planning and no order to fix: every Defect record that is not answered, grouped by the context of the
 * Architecture element that addresses it (its correction belongs there), or by the context that holds the Defect while none addresses it.
 * Defect never moves a record and sets nothing; where a correction belongs is Architecture's.
 */
export function toFix(tree, records, revision) {
  const g = {};
  for (const [id, d] of tree.defects) {
    if (judge(tree, id, records, revision).state === 'answered') continue;
    for (const o of tree.addressedBy.get(id) ?? [d.context]) (g[o] ??= []).push(id);
  }
  return g;
}

/** The shared red-list schema identifier; a plain string, no dependency on Controls. */
const RED_LIST_SCHEMA = 'kaal-controls/red-list@1';

/**
 * The acceptance of known reds, judged against a discovered tree. `list` is what the caller hands over as the accept list: the shared red-list file `{ schema, entries: [{ id, reference }] }`, where `id` is the Case id and `reference` the Defect id (the kind is the file's name and place, never a field).
 * An accepted entry names a recorded Defect and a Case that points at it and really runs (`T<n>.test.mjs`, never a parked `.red.mjs`). The list is
 * the deliberate acceptance and holds no state; the Case's own outcome is shown beside it, so a Case that turned GREEN stays visible. Nothing is
 * written. While discovery is incomplete a missing record or pointer is `unverified`, since it may sit in the location that could not be read.
 */
export function judgeKnown(list, tree, records = [], revision) {
  if (!list || typeof list !== 'object' || !Array.isArray(list.entries)) return [{ line: 'refused malformed list', ok: false }];
  if (list.schema !== RED_LIST_SCHEMA) return [{ line: `refused schema ${JSON.stringify(list.schema) ?? 'missing'}`, ok: false }];
  const seen = new Set();
  const out = list.entries.map((raw) => {
    if (!raw || typeof raw.id !== 'string' || typeof raw.reference !== 'string') return { line: `refused malformed ${JSON.stringify(raw)}`, ok: false };
    const e = { defect: raw.reference, case: raw.id };
    const key = `${e.defect} ${e.case}`;
    const no = (reason) => ({ line: `${tree.incomplete.length && /^(no-defect-record|case-does-not-point)/.test(reason) ? 'unverified' : 'refused'} ${reason} ${key}`, ok: false });
    if (seen.has(key)) return no('duplicate');
    seen.add(key);
    if (!tree.defects.has(e.defect)) return no('no-defect-record');
    if (!(tree.pointing.get(e.defect) ?? []).includes(e.case)) return no('case-does-not-point-at-defect');
    if (!/^T\d+\.test\.mjs$/.test(tree.caseFile.get(e.case) ?? '')) return no('case-not-runnable');
    return { line: `known ${key} ${caseOutcome(e.case, records, revision)}`, ok: true, key };
  });
  return out.sort((a, b) => (a.line < b.line ? -1 : 1));
}

if (process.argv[1] && process.argv[1].endsWith('known-defects.mjs')) {
  const a = process.argv.slice(2); const opt = (k) => a[a.indexOf(k) + 1];
  const json = async (k) => JSON.parse((await readFile(opt(k))).toString('utf8'));
  const tree = await readTree(await json('--places'));
  const records = a.includes('--records') ? await json('--records') : [];
  const revision = opt('--revision');
  if (a.includes('--list')) { for (const [o, ds] of Object.entries(toFix(tree, records, revision))) console.log(`${o}: ${ds.join(', ')}`); for (const l of incompleteLines(tree)) console.log(l); }
  else for (const l of report(tree, records, revision)) console.log(l);
  if (a.includes('--accepted')) { console.log('refused --accepted: Defect accepts nothing; hand the Known RED list over with --known'); process.exitCode = 2; }
  if (a.includes('--known')) {
    let list, read = false;
    try { list = JSON.parse((await readFile(opt('--known'))).toString('utf8')); read = true; } catch (e) { list = null; console.log(`incomplete known ${opt('--known')} (${e.code ?? 'unreadable'})`); process.exitCode = 2; }
    if (read) for (const r of judgeKnown(list, tree, records, revision)) { console.log(r.line); if (!r.ok) process.exitCode = 2; }
  }
  if (tree.incomplete.length) process.exitCode = 2; // incomplete discovery is no complete answer; empty output with exit 0 is a verified empty one
}
