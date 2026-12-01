// Case release/T2016 tests: release/C268. read() tells a path that is absent from a tree that was read successfully from an object that cannot be read; an unreadable or incomplete fact is UNKNOWN, never zero.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const MOD = join(repo, 'engineering/release-management/05-src/triggers/verify-triggers.mjs');
export const id = 'release/T2016';
export const tests = ['release/C268'];
export const title = 'absent is read from a tree that was read, never from a failed object read: a listed baseline whose blob is missing is unreadable, a tree that cannot be read is UNKNOWN';
export async function run() {
  const { read, judge, BASELINE } = await import(pathToFileURL(MOD).href);
  const g = (cwd, ...a) => execFileSync('git', ['-C', cwd, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8', stdio: 'pipe' }).trim();
  const tmp = mkdtempSync(join(tmpdir(), 't2016-'));
  const put = (dir, p, c) => { mkdirSync(join(dir, p, '..'), { recursive: true }); writeFileSync(join(dir, p), c); };
  const WF = '.github/workflows/a.yml';
  const make = (name, withBaseline) => {
    const d = join(tmp, name);
    g(tmp, 'init', '-q', d);
    put(d, WF, 'on:\n  pull_request:\n');
    if (withBaseline) put(d, BASELINE, '[]');
    g(d, 'add', '-A'); g(d, 'commit', '-q', '-m', name);
    return d;
  };
  const looseObject = (d, spec) => { const sha = g(d, 'rev-parse', spec); return join(d, '.git/objects', sha.slice(0, 2), sha.slice(2)); };
  try {
    // 1. the path is not in a tree that was read: absent (the key is not there at all)
    const none = make('none', false);
    assert.equal(BASELINE in read(none, 'HEAD'), false, 'a path absent from a read tree is not reported as present or unreadable');
    // 2. the path is there and readable: its text
    const has = make('has', true);
    assert.equal(read(has, 'HEAD')[BASELINE], '[]');
    // 3. the path is listed but its blob cannot be read: unreadable (null), never absent, and the judge answers UNKNOWN
    const blobGone = make('blobgone', true);
    rmSync(looseObject(blobGone, `HEAD:${BASELINE}`));
    const t3 = read(blobGone, 'HEAD');
    assert.equal(t3[BASELINE], null, 'a listed baseline with a missing blob must be unreadable, not absent');
    assert.equal(judge({ base: t3, head: t3 }).verdict, 'UNKNOWN', 'an unreadable baseline must be UNKNOWN');
    // 4. the tree that holds the path cannot be read: read fails, so nothing is judged as zero; the command answers UNKNOWN (exit 2)
    const treeGone = make('treegone', true);
    rmSync(looseObject(treeGone, `HEAD:${BASELINE.split('/').slice(0, -1).join('/')}`));
    assert.throws(() => read(treeGone, 'HEAD'), 'an unreadable tree must not read as an absent path');
    const r = spawnSync(process.execPath, [MOD, '--root', treeGone, '--base', 'HEAD', '--head', 'HEAD'], { encoding: 'utf8' });
    assert.equal(r.status, 2, `the command must answer UNKNOWN (exit 2), got ${r.status}: ${r.stdout}`);
    assert.match(r.stdout, /^UNKNOWN/);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}
