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
  writeFileSync(join(bin, 'npm'), '#!/usr/bin/env bash\n# only `npm view <dep> version --json` is faked\n[ "$1" = view ] || { echo "stub npm: unexpected $*" >&2; exit 2; }\necho "$2" >> "$STUB_DATA/npm.log"\nf=$(printf "%s" "$2" | tr / _)\n[ -f "$STUB_DATA/npm/$f.out" ] && cat "$STUB_DATA/npm/$f.out"\nexit $(cat "$STUB_DATA/npm/$f.code" 2>/dev/null || echo 0)\n');
  writeFileSync(join(bin, 'gh'), '#!/usr/bin/env bash\necho "$*" >> "$STUB_DATA/gh.log"\nf=$(printf "%s" "$2" | sed -n "s#^repos/\\([^/]*\\)/\\([^/]*\\)/releases/latest\\$#\\1__\\2#p;s#^repos/\\([^/]*\\)/\\([^/]*\\)/commits/\\(.*\\)\\$#\\1__\\2__\\3#p")\n[ -n "$f" ] && [ -f "$STUB_DATA/gh/$f" ] || { echo "gh: Not Found (HTTP 404)" >&2; exit 1; }\ncat "$STUB_DATA/gh/$f"\n');
  chmodSync(join(bin, 'npm'), 0o755); chmodSync(join(bin, 'gh'), 0o755);
  for (const [k, v] of Object.entries(w.npm ?? {})) { const f = k.replace(/\//g, '_'); writeFileSync(join(data, 'npm', f + '.out'), v.out ?? ''); writeFileSync(join(data, 'npm', f + '.code'), String(v.code ?? 0)); }
  for (const [k, v] of Object.entries(w.gh ?? {})) writeFileSync(join(data, 'gh', k.replace(/\//g, '__')), v + '\n');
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

// A package folder with a manifest and, unless lock is false, a lockfile that states the installed versions.
export const pkg = (name: string, deps: Record<string, string> = {}, dev: Record<string, string> = {}, lock = true) => ({
  ['packages/' + name + '/package.json']: JSON.stringify({ name, dependencies: deps, devDependencies: dev }) + '\n',
  ...(lock ? { ['packages/' + name + '/package-lock.json']: JSON.stringify({ lockfileVersion: 3, packages: Object.fromEntries(Object.entries({ ...deps, ...dev }).map(([k, v]) => ['node_modules/' + k, { version: v.replace(/^[^0-9]*/, '') }])) }) + '\n' } : {}),
});
export const view = (version: string) => JSON.stringify(version) + '\n';
