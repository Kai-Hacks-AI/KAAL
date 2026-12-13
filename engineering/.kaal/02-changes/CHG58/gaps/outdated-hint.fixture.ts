// Fixture of CHG58: the real outdated-hint.sh with stub `npm` and `gh` earlier on PATH (the environment is faked, not the behaviour).
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export const repo = new URL('../../../../../', import.meta.url).pathname;
export const script = join(repo, 'engineering/13-source/github/scripts/outdated-hint.sh');

type World = { npm?: Record<string, { out?: string; code?: number }>; gh?: Record<string, string>; files?: Record<string, string> };
export const world = (w: World) => {
  const r = mkdtempSync(join(tmpdir(), 'chg58-'));
  const bin = join(r, '.stub/bin'), data = join(r, '.stub/data');
  mkdirSync(bin, { recursive: true }); mkdirSync(join(data, 'npm'), { recursive: true }); mkdirSync(join(data, 'gh'), { recursive: true });
  writeFileSync(join(bin, 'npm'), '#!/usr/bin/env bash\necho "$PWD" >> "$STUB_DATA/npm.log"\nf=$(basename "$PWD")\n[ -f "$STUB_DATA/npm/$f.out" ] && cat "$STUB_DATA/npm/$f.out"\nexit $(cat "$STUB_DATA/npm/$f.code" 2>/dev/null || echo 0)\n');
  writeFileSync(join(bin, 'gh'), '#!/usr/bin/env bash\necho "$*" >> "$STUB_DATA/gh.log"\nrepo=$(printf "%s" "$2" | sed -n "s#^repos/\\([^/]*\\)/\\([^/]*\\)/releases/latest\\$#\\1__\\2#p")\n[ -f "$STUB_DATA/gh/$repo" ] || { echo "gh: Not Found (HTTP 404)" >&2; exit 1; }\ncat "$STUB_DATA/gh/$repo"\n');
  chmodSync(join(bin, 'npm'), 0o755); chmodSync(join(bin, 'gh'), 0o755);
  for (const [k, v] of Object.entries(w.npm ?? {})) { writeFileSync(join(data, 'npm', k + '.out'), v.out ?? ''); writeFileSync(join(data, 'npm', k + '.code'), String(v.code ?? 0)); }
  for (const [k, v] of Object.entries(w.gh ?? {})) writeFileSync(join(data, 'gh', k.replace('/', '__')), v + '\n');
  for (const [k, v] of Object.entries(w.files ?? {})) { mkdirSync(dirname(join(r, k)), { recursive: true }); writeFileSync(join(r, k), v); }
  return r;
};

export const run = (r: string, changed: string[]) => {
  const list = join(r, 'changed.txt'); writeFileSync(list, changed.join('\n') + (changed.length ? '\n' : ''));
  const summary = join(r, 'summary.md'); writeFileSync(summary, '');
  const data = join(r, '.stub/data');
  const s = spawnSync('bash', [script, r, list], { encoding: 'utf8', env: { ...process.env, PATH: `${join(r, '.stub/bin')}:${process.env.PATH}`, STUB_DATA: data, GITHUB_STEP_SUMMARY: summary } });
  const log = (f: string) => existsSync(join(data, f)) ? readFileSync(join(data, f), 'utf8').split('\n').filter(Boolean) : [];
  return { code: s.status, out: s.stdout, err: s.stderr, summary: readFileSync(summary, 'utf8'), npmCalls: log('npm.log'), ghCalls: log('gh.log') };
};

export const pkg = (name: string) => ({ ['packages/' + name + '/package.json']: '{"name":"x"}\n' });
export const outdated = (dep: string, current: string, latest: string) => JSON.stringify({ [dep]: { current, wanted: current, latest, location: 'node_modules/' + dep } });
