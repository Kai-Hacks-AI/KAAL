// The command is a placeholder shape: kaal-tests eval <run.json> <report.json>.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bin } from './support.ts';

export function evalObserve(run: object, report: object): any {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-eval-'));
  writeFileSync(join(dir, 'run.json'), JSON.stringify(run));
  writeFileSync(join(dir, 'report.json'), JSON.stringify(report));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'eval', join(dir, 'run.json'), join(dir, 'report.json')], { encoding: 'utf8', env });
  try { return JSON.parse(r.stdout); } catch { return undefined; }
}

export const run = {
  arm: 'B-skill', agent: 'fixture-agent', model: 'fixture-model', runtime: { node: '24.0.0' }, skill: { sha256: 'abc' },
  key: { t1: 'GREEN', t3: 'UNKNOWN', t8: 'UNKNOWN, complete false' },
};

