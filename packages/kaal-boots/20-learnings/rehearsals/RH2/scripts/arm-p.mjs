// Arm P. No agent: observe BOOTS' own Case for every target row with kaal-tests, from this checkout.
// Usage: node scripts/arm-p.mjs <runId>    (needs Node >=24; each Case builds BOOTS, so it takes a few minutes)
import { bootsRoot, cellDir, join, readFileSync, readJson, readdirSync, rh, run, writeJson } from './lib.mjs';

const runId = process.argv[2];
if (!runId) { console.error('usage: node scripts/arm-p.mjs <runId>'); process.exit(2); }
const definition = readJson(join(rh, 'evals.json'));
const kaalTests = join(bootsRoot, '..', 'kaal-tests', 'skills', 'kaal-tests', 'scripts', 'kaal-tests.mjs');
const casesDir = join(bootsRoot, '11-requirements');
const head = (text) => /^(?:\/\*---|---)\r?\n([\s\S]*?)\r?\n(?:---\*\/|---)/.exec(text)?.[1] ?? '';
const field = (h, k) => new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(h)?.[1];
const cases = readdirSync(casesDir).filter((f) => f.endsWith('.test.ts')).map((f) => {
  const h = head(readFileSync(join(casesDir, f), 'utf8'));
  return { file: f, id: field(h, 'id'), guid: field(h, 'guid'), verifies: (field(h, 'verifies') ?? '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean) };
});

for (const [row, { guid }] of Object.entries(definition.rows)) {
  const mine = cases.filter((c) => c.verifies.includes(guid));
  const observed = mine.map((c) => {
    const r = run(process.execPath, [kaalTests, 'observe', c.guid, bootsRoot], bootsRoot, { allowFail: true });
    let report; try { report = JSON.parse(r.stdout); } catch { report = undefined; }
    return { case: c.id, guid: c.guid, outcome: report?.cases?.[c.guid] ?? 'UNKNOWN', execution: report?.execution?.[c.guid] ?? 'not-run', complete: report?.complete === true };
  });
  const valid = observed.every((o) => o.complete && o.execution === 'succeeded');
  const outcome = observed.length === 0 || !valid || observed.some((o) => o.outcome === 'UNKNOWN') ? 'UNKNOWN' : observed.some((o) => o.outcome === 'RED') ? 'RED' : 'GREEN';
  writeJson(join(cellDir(runId, 'P', row), 'score.json'), { schema: 'kaal-boots/rh2-cell@1', run: runId, arm: 'P', task: row, rows: [row], outcome, cases: observed, reasons: observed.length === 0 ? ['the row has no Case'] : [] });
  console.log(JSON.stringify({ row, outcome, cases: observed.map((o) => `${o.case}:${o.outcome}`) }));
}
