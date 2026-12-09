// build.mjs <runId>: build the evaluated artifact ONCE for a run, pin its digests, and verify the exact Skill with GUIDES.
// The subject is the package folder in KAAL_RELEASES_PKG (default: this checkout), a checkout of the commit under evaluation; its git commit is recorded.
// Needs: that package built (dist and dist/skills/kaal-releases), KAAL_GUIDES = path to the built kaal-guides.js,
// and `agentskills` (skills-ref==0.1.1) on PATH. Writes runs/<runId>/artifact/{kaal-releases.tgz,skill/,artifact.json}. Imports nothing outside node:*.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export function digestOfFolder(dir) {
  const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => statSync(join(dir, f)).isFile()).sort();
  const hash = createHash('sha256');
  for (const f of files) hash.update(`${f.split('\\').join('/')}\0`).update(readFileSync(join(dir, f))).update('\0');
  return hash.digest('hex');
}
export const digestOfFile = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('build.mjs')) {
  const runId = process.argv[2];
  const guides = process.env.KAAL_GUIDES;
  if (!runId || !guides) {
    console.error('usage: KAAL_GUIDES=<kaal-guides.js> node build.mjs <runId>');
    process.exit(3);
  }
  const pkg = resolve(process.env.KAAL_RELEASES_PKG ?? join(import.meta.dirname, '..', '..', '..', '..'));
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: pkg, encoding: 'utf8' }).trim();
  const out = join(import.meta.dirname, '..', 'runs', runId, 'artifact');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  // one packed tarball for all arms
  const name = execFileSync('npm', ['pack', '--pack-destination', out, '--silent'], { cwd: pkg, encoding: 'utf8' }).trim().split('\n').pop();
  renameSync(join(out, name), join(out, 'kaal-releases.tgz'));
  // one Skill, taken from the same build, verified in place
  cpSync(join(pkg, 'dist', 'skills', 'kaal-releases'), join(out, 'skill', 'kaal-releases'), { recursive: true });
  const verify = spawnSync('node', [guides, 'verify', 'skill', join(out, 'skill', 'kaal-releases')], { encoding: 'utf8' });
  const record = {
    subjectCommit: commit,
    tarball: { file: 'kaal-releases.tgz', sha256: digestOfFile(join(out, 'kaal-releases.tgz')) },
    skill: { folder: 'skill/kaal-releases', sha256: digestOfFolder(join(out, 'skill', 'kaal-releases')) },
    guidesVerify: { exit: verify.status, result: verify.stdout.trim().split('\n').pop() },
  };
  writeFileSync(join(out, 'artifact.json'), JSON.stringify(record, null, 2) + '\n');
  console.log(JSON.stringify(record));
  if (verify.status !== 0) process.exit(1);
}
