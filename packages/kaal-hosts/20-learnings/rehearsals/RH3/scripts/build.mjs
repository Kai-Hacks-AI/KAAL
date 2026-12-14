// Builds the HOSTS release artifact the way rc.0 is made (PACKAGES Pick, then Pack) from a clean checkout of the pinned commit, and compares the digests pinned in run-spec.json.
// Usage: node scripts/build.mjs <checkout-dir> <work-dir>      Exit: 0 all three digests match, 1 a digest differs (MISMATCH), 2 it could not build (UNKNOWN), 3 wrong invocation.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const spec = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'run-spec.json'), 'utf8')).artifact;
if (typeof spec.sourceCommit !== 'string') { console.error('UNKNOWN: the artifact is not pinned yet (run-spec.json): nothing to build'); process.exit(2); }
const [checkoutArg, workArg] = process.argv.slice(2);
if (!checkoutArg || !workArg) { console.error('usage: node scripts/build.mjs <checkout-dir> <work-dir>'); process.exit(3); }
const checkout = resolve(checkoutArg);
const work = resolve(workArg);
mkdirSync(work, { recursive: true });
const run = (cmd, args, cwd, quiet = false) => {
  const done = spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (done.error || done.status !== 0) { console.error(`UNKNOWN: ${cmd} ${args.join(' ')} failed${done.error ? `: ${done.error.message}` : ` (exit ${done.status})\n${done.stderr}`}`); process.exit(2); }
  return quiet ? '' : done.stdout;
};

const head = run('git', ['rev-parse', 'HEAD'], checkout).trim();
if (head !== spec.sourceCommit) { console.error(`UNKNOWN: the checkout is at ${head}, not the pinned ${spec.sourceCommit}`); process.exit(2); }
if (run('git', ['status', '--porcelain'], checkout).trim() !== '') { console.error('UNKNOWN: the checkout is not clean'); process.exit(2); }
if (Number(process.versions.node.split('.')[0]) < 24) { console.error(`UNKNOWN: Node ${process.version} is older than 24`); process.exit(2); }

// The release workflow reaches the PACKAGES tool through one script of the checkout (packages-tool.sh), whatever layout the tool has. This build does the same, so it makes the artifact the way a release does.
const script = join(checkout, 'engineering/.kaal/wiring/workflows/packages-tool.sh');
const env = { ...process.env, RUNNER_TEMP: work, KAAL_REPO_ROOT: checkout };
const sh = (args) => {
  const done = spawnSync('bash', [script, ...args], { cwd: checkout, encoding: 'utf8', env, maxBuffer: 256 * 1024 * 1024 });
  if (done.error || done.status !== 0) { console.error(`UNKNOWN: packages-tool.sh ${args.join(' ')} failed${done.error ? `: ${done.error.message}` : ` (exit ${done.status})\n${done.stderr}`}`); process.exit(2); }
  return done.stdout;
};
run('npm', ['ci', '--ignore-scripts', '--prefix', join(checkout, 'packages/kaal-packages')], checkout, true);
const pick = JSON.parse(sh(['pick', 'packages/kaal-hosts']));
writeFileSync(join(work, 'pick.json'), JSON.stringify(pick, null, 2));
const pack = JSON.parse(sh(['pack', pick.handoff]));
const found = { contentIntegrity: pack.contentIntegrity, tarballIntegrity: pack.tarballIntegrity, packagesToolTarballIntegrity: pack.tool.tarballIntegrity };
const result = Object.fromEntries(Object.entries(found).map(([k, v]) => [k, { expected: spec[k], found: v, outcome: v === spec[k] ? 'MATCH' : 'MISMATCH' }]));
writeFileSync(join(work, 'artifact.json'), JSON.stringify({ name: pack.name, version: pack.version, sourceCommit: head, tarball: pack.tarball, node: process.version, digests: result }, null, 2));
for (const [k, v] of Object.entries(result)) console.log(`${v.outcome} ${k}`);
console.log(`tarball: ${pack.tarball}\nartifact.json: ${join(work, 'artifact.json')}`);
process.exit(Object.values(result).every((v) => v.outcome === 'MATCH') ? 0 : 1);
