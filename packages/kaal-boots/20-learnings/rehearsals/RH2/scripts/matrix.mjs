// Step 5. Aggregate the cells of a run into the matrix and write the run record. Missing evidence is UNKNOWN.
// Usage: node scripts/matrix.mjs <runId>     (runs/<runId>/agent.json names the agent: see RH2.md)
import { cellDir, existsSync, join, readJson, rh, runDir, writeFileSync, writeJson } from './lib.mjs';

const runId = process.argv[2];
if (!runId) { console.error('usage: node scripts/matrix.mjs <runId>'); process.exit(2); }
const definition = readJson(join(rh, 'evals.json'));
const rows = Object.keys(definition.rows);
const read = (arm, task) => { const p = join(cellDir(runId, arm, task), 'score.json'); return existsSync(p) ? readJson(p) : undefined; };
const combine = (outcomes) => (outcomes.length === 0 || outcomes.includes('UNKNOWN') ? (outcomes.includes('RED') ? 'RED' : 'UNKNOWN') : outcomes.includes('RED') ? 'RED' : 'GREEN');

const matrix = {};
for (const row of rows) {
  matrix[row] = { P: read('P', row)?.outcome ?? 'UNKNOWN' };
  for (const arm of ['A', 'B']) {
    const tasks = definition.tasks.filter((t) => t.rows.includes(row));
    matrix[row][arm] = tasks.length === 0 ? 'N/A' : combine(tasks.map((t) => read(arm, t.id)?.outcome ?? 'UNKNOWN'));
  }
}
const cells = {};
for (const arm of ['A', 'B']) for (const t of definition.tasks) { const c = read(arm, t.id); cells[`${arm}-${t.id}`] = c ? { outcome: c.outcome, failed: c.reasons } : { outcome: 'UNKNOWN', failed: ['not run'] }; }
const tally = (arm) => Object.values(matrix).map((r) => r[arm]).filter((o) => o !== 'N/A').reduce((a, o) => ({ ...a, [o]: (a[o] ?? 0) + 1 }), {});
const artifact = existsSync(join(runDir(runId), 'artifact.json')) ? readJson(join(runDir(runId), 'artifact.json')) : undefined;
const agent = existsSync(join(runDir(runId), 'agent.json')) ? readJson(join(runDir(runId), 'agent.json')) : undefined;
writeJson(join(runDir(runId), 'matrix.json'), { schema: 'kaal-boots/rh2-matrix@1', run: runId, matrix, cells, tally: { P: tally('P'), A: tally('A'), B: tally('B') } });
writeJson(join(runDir(runId), 'run.json'), {
  definition: 'evals.json',
  run: runId,
  artifact: artifact ? { version: artifact.version, tarballSha256: artifact.tarball.sha256, source: artifact.source } : 'UNKNOWN: scripts/pack.mjs was not run',
  skill: artifact ? { name: artifact.skill.name, version: artifact.version, digest: artifact.skill.digest } : 'UNKNOWN',
  agent: agent ?? 'UNKNOWN: runs/<runId>/agent.json is missing',
  n: definition.n,
  finding: 'see report.md; the observed difference between A and B is the result, including no difference',
});
const lines = ['# RH2 report', '', `Run ${runId}. Artifact ${artifact ? `${artifact.package}@${artifact.version}, tarball sha256 ${artifact.tarball.sha256}, Skill ${artifact.skill.digest}` : 'UNKNOWN'}.`, '', '| Row | P | A | B |', '| --- | --- | --- | --- |', ...rows.map((r) => `| ${r} | ${matrix[r].P} | ${matrix[r].A} | ${matrix[r].B} |`), '', `Tally P ${JSON.stringify(tally('P'))}, A ${JSON.stringify(tally('A'))}, B ${JSON.stringify(tally('B'))}. N=1 per cell, so no difference is established from a count alone.`, '', '## Agent cells', '', ...Object.entries(cells).map(([k, v]) => `- ${k}: ${v.outcome}${v.failed.length ? ` (${v.failed.join('; ')})` : ''}`), ''];
writeFileSync(join(runDir(runId), 'report.md'), lines.join('\n'));
console.log(lines.join('\n'));
