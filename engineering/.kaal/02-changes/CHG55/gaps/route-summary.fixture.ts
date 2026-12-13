// Fixture of CHG55: the real route-line.sh against the real RELEASES command in a temporary main checkout.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export const repo = new URL('../../../../../', import.meta.url).pathname;
const home = join(repo, 'engineering/13-source/github/scripts/route-line.sh');
export const script = existsSync(home) ? home : join(repo, 'engineering/.kaal/wiring/workflows/route-line.sh');

// Folders a and b each own one route; c and d have no config.
export const root = () => {
  const r = mkdtempSync(join(tmpdir(), 'chg55-'));
  mkdirSync(join(r, 'packages'), { recursive: true });
  symlinkSync(join(repo, 'packages/kaal-releases'), join(r, 'packages/kaal-releases'));
  for (const f of ['a', 'b']) {
    mkdirSync(join(r, f, '.kaal/config'), { recursive: true });
    writeFileSync(join(r, f, '.kaal/config/release.conf'), `any -> kaal/${f}/* -> main\n`);
  }
  return r;
};

export const run = (r: string, from: string, paths: string[], into = 'main') => {
  const list = join(r, 'paths.txt'); writeFileSync(list, paths.join('\n') + '\n');
  const summary = join(r, 'summary.md'), output = join(r, 'output.txt');
  writeFileSync(summary, ''); writeFileSync(output, '');
  const s = spawnSync('bash', [script, r, from, into, list], {
    encoding: 'utf8',
    env: { ...process.env, PATH: `${dirname(process.execPath)}:${process.env.PATH}`, GITHUB_STEP_SUMMARY: summary, GITHUB_OUTPUT: output },
  });
  const out = readFileSync(output, 'utf8').split('\n').find(l => l.startsWith('result='));
  return { code: s.status, stdout: s.stdout, stderr: s.stderr, summary: readFileSync(summary, 'utf8'), result: out ? JSON.parse(out.slice(7)) : null };
};

// Folders p, q (the same routes written in another order, q with a repeated line) and r (another route); `s` is the branch they share.
export const rootSets = () => {
  const r = mkdtempSync(join(tmpdir(), 'chg55-'));
  mkdirSync(join(r, 'packages'), { recursive: true });
  symlinkSync(join(repo, 'packages/kaal-releases'), join(r, 'packages/kaal-releases'));
  const confs: Record<string, string> = { p: 'any -> kaal/s/* -> main\nmain -> kaal/**\n', q: 'main -> kaal/**\nany -> kaal/s/* -> main\nany -> kaal/s/* -> main\n', r: 'any -> kaal/r/* -> main\n' };
  for (const [f, c] of Object.entries(confs)) { mkdirSync(join(r, f, '.kaal/config'), { recursive: true }); writeFileSync(join(r, f, '.kaal/config/release.conf'), c); }
  return r;
};
