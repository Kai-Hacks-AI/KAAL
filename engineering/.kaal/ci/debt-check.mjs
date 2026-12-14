// Engineering CI (CHG10): compose the debt gate. It judges nothing; CONTROLS judges (`kaal-controls check debt <rule.json> <report.json>`).
//   node debt-check.mjs <package-dir> <report.json>
// One call per open Change on the part of the report that holds the Cases the Change plans, in the Change's own phase, and one for the rest with no planned Case.
// Verdict by CONTROLS' own semantics: an established FAIL (1) is never masked; otherwise ERROR (3), otherwise UNKNOWN (2), otherwise PASS (0). CONTROLS' results are printed unchanged.
// KAAL_CONTROLS_BIN names another executable than `kaal-controls`.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [, , dir, reportFile] = process.argv;
if (!dir || !reportFile) { console.error('usage: debt-check.mjs <package-dir> <report.json>'); process.exit(3); }

const assembled = spawnSync(process.execPath, [new URL('./assemble-debt.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), dir], { encoding: 'utf8' });
if (assembled.status !== 0) { process.stderr.write(assembled.stderr); process.exit(assembled.status ?? 3); }
let report;
try { report = JSON.parse(readFileSync(reportFile, 'utf8')); } catch (e) { console.error(`UNKNOWN: the report cannot be read (${e.message})`); process.exit(2); }

const { changes } = JSON.parse(assembled.stdout);
const part = (guids) => ({
  ...report,
  cases: Object.fromEntries(Object.entries(report.cases ?? {}).filter(([g]) => guids(g))),
  execution: Object.fromEntries(Object.entries(report.execution ?? {}).filter(([g]) => guids(g))),
});
const allPlanned = new Set(changes.flatMap((c) => c.rule.planned));
const calls = [...changes.map((c) => ({ rule: c.rule, report: part((g) => c.rule.planned.includes(g)) })),
  { rule: { schema: 'kaal-controls/debt@1', kind: 'planned', phase: 'do', planned: [] }, report: part((g) => !allPlanned.has(g)) }];

const bin = process.env.KAAL_CONTROLS_BIN || 'kaal-controls';
const tmp = mkdtempSync(join(tmpdir(), 'kaal-debt-check-'));
const statuses = [];
try {
  calls.forEach((c, i) => {
    const rule = join(tmp, `rule-${i}.json`), rep = join(tmp, `report-${i}.json`);
    writeFileSync(rule, JSON.stringify(c.rule));
    writeFileSync(rep, JSON.stringify(c.report));
    const r = spawnSync(bin, ['check', 'debt', rule, rep], { encoding: 'utf8' });
    if (r.stdout) process.stdout.write(r.stdout.endsWith('\n') ? r.stdout : r.stdout + '\n');
    if (r.stderr) process.stderr.write(r.stderr);
    statuses.push(r.status ?? 3);
  });
} finally { rmSync(tmp, { recursive: true, force: true }); }

const known = (s) => [0, 1, 2, 3].includes(s) ? s : 3;
const s = statuses.map(known);
process.exit(s.includes(1) ? 1 : s.includes(3) ? 3 : s.includes(2) ? 2 : 0);
