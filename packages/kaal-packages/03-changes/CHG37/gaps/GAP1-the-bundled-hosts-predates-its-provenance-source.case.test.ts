/*---
id: TC93
guid: 0c185665-8ef2-411c-865d-755d40f73c30
verifies: [77aa4245-ea0b-42c4-8352-282f978980ff]
---*/
// CHG37 GAP1: the bundled HOSTS is built from one explicitly identified source commit that carries HOSTS CHG28. Its provenance and integrity
// are recorded, in 14-operations/hosts-dependency.md, so that anyone can rebuild it and compare. The vendored tarball holds exactly the
// content PACKAGES' own Pick builds from that commit. The version stays the declared 0.0.1-rc.2, and the record says that bundling it neither
// releases rc.2 nor selects its candidate.
// The content comparison uses PACKAGES' own capabilities: Pick builds the content and lists each file with its integrity, and `digest` and
// `contentDigest` (content.ts) state a file's integrity and a content integrity as Pick does. No packaging logic is repeated here. npm's
// tarball integrity is npm's own format, not a KAAL digest, so it is computed as npm computes it.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { report } from '../../../11-requirements/fixtures/pick-pack.ts';
import { contentDigest, digest } from '../../../13-source/skills/kaal-packages/scripts/content.ts';

// The source this Change names: the last commit that changed packages/kaal-hosts on main when it was planned, and HOSTS' tree there.
const SOURCE = '002888f78f58e2c7301bee58a43790a67cf98b86';
const TREE = '5affad432568ec2bffe17c72c76258183fa6e934';
const TARBALL = 'vendor/kaihacksai-kaal-hosts-0.0.1-rc.2.tgz';
// main before this Change: its vendored tarball is the bundle built from 2176ac7a, before HOSTS CHG28.
const BEFORE = '678cf9e1affd048c7e935386203fa6745fc14c16';

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));
const repo = fileURLToPath(new URL('../../../../../', import.meta.url));
const git = (...args: string[]) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim();
const sri = (bytes: Buffer) => `sha512-${createHash('sha512').update(bytes).digest('base64')}`;

// The record, the lock and the tarball of a package folder: PACKAGES itself, or a folder a negative Case builds.
const recordOf = (dir: string) => {
  const text = readFileSync(join(dir, '14-operations/hosts-dependency.md'), 'utf8');
  const field = (pattern: RegExp, what: string) => { const m = pattern.exec(text); assert.ok(m, `hosts-dependency.md records the ${what}`); return m![1]; };
  return {
    text,
    commit: field(/source commit `([0-9a-f]{40})`/, 'source commit'),
    tree: field(/HOSTS tree `([0-9a-f]{40})`/, 'tree of packages/kaal-hosts at the source commit'),
    tarball: field(/tarball integrity `(sha512-[A-Za-z0-9+/=]+)`/, 'tarball integrity'),
    content: field(/content integrity `(sha512-[A-Za-z0-9+/=]+)`/, 'content integrity'),
  };
};
const lockOf = (dir: string) => JSON.parse(readFileSync(join(dir, 'package-lock.json'), 'utf8')).packages['node_modules/@kaihacksai/kaal-hosts'];

// The content PACKAGES' own Pick builds from the source commit this Change names (test 1 holds the record to it), built once for the file.
const cleanups: (() => void)[] = [];
let rebuilt: { contentIntegrity: string; files: { path: string; integrity: string }[] };
before(() => {
  const tool = setup({ after: (fn: () => void) => cleanups.push(fn) });
  const dir = mkdtempSync(join(tmpdir(), 'kaal-hosts-source-'));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync('sh', ['-c', `git -C "${repo}" archive ${SOURCE} packages/kaal-hosts | tar -x -C "${dir}"`]);
  const picked = tool.command('pick', join(dir, 'packages/kaal-hosts'));
  assert.equal(picked.status, 0, picked.stderr);
  rebuilt = report(picked.stdout);
});
after(() => { for (const fn of cleanups.reverse()) fn(); });

// Whether a tarball holds exactly the rebuilt content: the same files, each with the integrity Pick lists, and so the same content integrity.
async function correspondence(tarball: string): Promise<string[]> {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-hosts-bundle-'));
  try {
    execFileSync('tar', ['-xzf', tarball, '-C', dir]);
    const root = join(dir, 'package');
    const walk = (d: string): string[] => readdirSync(d).flatMap((n) => statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [relative(root, join(d, n)).split('\\').join('/')]);
    const held = new Map<string, string>();
    for (const path of walk(root)) held.set(path, await digest(readFileSync(join(root, path))));
    const findings: string[] = [];
    const listed = new Set(rebuilt.files.map((f) => f.path));
    for (const f of rebuilt.files) if (held.get(f.path) !== f.integrity) findings.push(`${f.path} is not the rebuilt content`);
    for (const path of held.keys()) if (!listed.has(path)) findings.push(`${path} is not in the rebuilt content`);
    const shipped = rebuilt.files.filter((f) => f.path !== 'identity.json').map((f) => ({ path: f.path, integrity: held.get(f.path) ?? 'missing' }));
    if (await contentDigest(shipped) !== rebuilt.contentIntegrity) findings.push('the content integrity of the tarball is not the rebuilt content integrity');
    return findings;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('GAP1: the record names the source commit this Change names, and the tree of packages/kaal-hosts there', () => {
  const r = recordOf(packageRoot);
  assert.equal(r.commit, SOURCE, 'the bundle is built from the source commit this Change names');
  assert.equal(r.tree, TREE, 'the record names the tree of packages/kaal-hosts at that commit');
  assert.equal(git('rev-parse', `${r.commit}:packages/kaal-hosts`), r.tree, 'the recorded tree is the tree at the recorded commit');
  assert.equal(execFileSync('git', ['-C', repo, 'merge-base', '--is-ancestor', r.commit, 'HEAD']).length, 0, 'the source commit is in the history of this delivery');
});

test('GAP1: the source commit carries HOSTS CHG28, the provenance source', () => {
  const npmjs = git('show', `${recordOf(packageRoot).commit}:packages/kaal-hosts/13-source/npmjs.ts`);
  assert.match(npmjs, /gitCommit/, 'observeProvenance at the source commit reads the commit a provenance statement names');
  assert.match(npmjs, /source: Source \| null/, 'and reports it as `source`');
});

test('GAP1: the lock, the record and the vendored tarball state one integrity, and the tarball is the declared version', () => {
  const r = recordOf(packageRoot), lock = lockOf(packageRoot);
  assert.equal(lock.resolved, `file:${TARBALL}`, 'the lock resolves HOSTS from the vendored tarball');
  assert.equal(lock.version, '0.0.1-rc.2');
  const actual = sri(readFileSync(join(packageRoot, TARBALL)));
  assert.equal(lock.integrity, actual, 'the lock records the integrity of the vendored tarball');
  assert.equal(r.tarball, actual, 'the record states the same tarball integrity');
  const manifest = JSON.parse(execFileSync('tar', ['-xOzf', join(packageRoot, TARBALL), 'package/package.json'], { encoding: 'utf8' }));
  assert.equal(manifest.version, '0.0.1-rc.2', 'the bundled HOSTS declares the version HOSTS declares; no version is invented');
  const own = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
  assert.equal(own.dependencies['@kaihacksai/kaal-hosts'], '0.0.1-rc.2');
  assert.ok(own.bundleDependencies.includes('@kaihacksai/kaal-hosts'), 'HOSTS stays bundled until it is published (CHG36)');
});

test('GAP1: the record says that bundling the declared version neither releases rc.2 nor selects its candidate', () => {
  const text = recordOf(packageRoot).text;
  assert.match(text, /does not release `0\.0\.1-rc\.2`/, 'no release is implied');
  assert.match(text, /does not select the rc\.2 release candidate/, 'no candidate is selected');
});

test('GAP1: PACKAGES\' own Pick, run on a Git archive of the source commit, gives the recorded content integrity', () => {
  assert.equal(rebuilt.contentIntegrity, recordOf(packageRoot).content, 'the bundle can be rebuilt from its recorded source and compared');
});

test('GAP1: the vendored tarball holds exactly the content Pick rebuilds from the source commit', async () => {
  assert.deepEqual(await correspondence(join(packageRoot, TARBALL)), [], 'the actual bundle is the recorded source\'s content, file by file');
});

test('GAP1: the bundle from before this Change, with a lock and a record made to agree with it, is rejected', async (t) => {
  // A package folder that keeps the newly declared source and its content integrity, but holds the old tarball. Its lock and its recorded
  // tarball integrity are made to match that tarball, so only the correspondence with the source can tell.
  const dir = mkdtempSync(join(tmpdir(), 'kaal-packages-stale-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'vendor')); mkdirSync(join(dir, '14-operations'));
  const old = execFileSync('git', ['-C', repo, 'show', `${BEFORE}:packages/kaal-packages/${TARBALL}`], { maxBuffer: 1 << 26 });
  writeFileSync(join(dir, TARBALL), old);
  const lock = JSON.parse(readFileSync(join(packageRoot, 'package-lock.json'), 'utf8'));
  lock.packages['node_modules/@kaihacksai/kaal-hosts'].integrity = sri(old);
  writeFileSync(join(dir, 'package-lock.json'), JSON.stringify(lock));
  copyFileSync(join(packageRoot, 'package.json'), join(dir, 'package.json'));
  writeFileSync(join(dir, '14-operations/hosts-dependency.md'), `source commit \`${SOURCE}\`, HOSTS tree \`${TREE}\`\n- tarball integrity \`${sri(old)}\`\n- content integrity \`${rebuilt.contentIntegrity}\`\n`);
  const r = recordOf(dir), stale = lockOf(dir), actual = sri(readFileSync(join(dir, TARBALL)));
  assert.deepEqual([stale.integrity, r.tarball, r.commit, r.content], [actual, actual, SOURCE, rebuilt.contentIntegrity], 'the integrity checks alone cannot tell this folder from a correct one');
  const findings = await correspondence(join(dir, TARBALL));
  assert.ok(findings.length > 0, 'the old bundle does not correspond to the declared source');
  assert.ok(findings.includes('the content integrity of the tarball is not the rebuilt content integrity'), JSON.stringify(findings));
});
