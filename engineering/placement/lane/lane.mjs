#!/usr/bin/env node
// The placement lane (engineering/F232): runs a package's Cases with testing's runner, judges them with judgeLane, prints held ids and findings.
// usage: lane.mjs [--root package-dir] [test files…]. Exit 0 ok, 1 findings, 2 invalid input.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCases } from 'kaal-testing/run';
import { changesOf } from './changes-of.mjs';
import { judgeLane } from './judge-lane.mjs';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const argv = process.argv.slice(2);
let root = join(repo, 'packages/kaal-controls'); const files = [];
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === '--root') root = resolve(argv[++i] ?? '');
  else files.push(argv[i]);
}
try {
  if (!existsSync(root)) throw new Error(`root ${root} does not exist`);
  const tests = files.length > 0 ? files : readdirSync(join(root, 'test')).filter((f) => /\.test\.mjs$/.test(f)).sort().map((f) => `test/${f}`);
  const entries = [];
  const walk = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p); } else if (/\.(md|mjs|json)$/.test(e.name)) entries.push({ path: relative(root, p).split(sep).join('/'), text: readFileSync(p, 'utf8') }); } };
  for (const d of ['00-changes', '01-changes', '02-changes', '01-intent', '02-requirements']) if (existsSync(join(root, d))) walk(join(root, d));
  const changes = changesOf(entries);
  const report = await runCases({ files: tests, root });
  const result = judgeLane({ report, changes });
  const refs = new Map(changes.flatMap((c) => c.planned.map((id) => [id, c.id])));
  for (const id of result.held) console.log(`held (planned RED): ${id} [${refs.get(id)}]`);
  for (const f of result.findings) console.log(`finding: ${f}`);
  console.log(`observed ${JSON.stringify(report.counts)}; held ${result.held.length}; findings ${result.findings.length}`);
  process.exitCode = result.ok ? 0 : 1;
} catch (error) {
  console.error(`lane: ${error.message}`);
  process.exitCode = 2;
}
