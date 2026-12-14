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

const tool = join(checkout, 'packages/kaal-packages');
const cli = join(tool, 'skills/kaal-packages/scripts/kaal-packages.mjs');
run('npm', ['ci', '--ignore-scripts', '--prefix', tool], checkout, true);
const pick = JSON.parse(run(process.execPath, [cli, 'pick', 'packages/kaal-hosts'], checkout));
writeFileSync(join(work, 'pick.json'), JSON.stringify(pick, null, 2));
run('npm', ['pack', tool, '--silent'], work, true);
const toolTarball = join(work, 'kaihacksai-kaal-packages-0.0.1-rc.0.tgz');
const pack = JSON.parse(run(process.execPath, [cli, 'pack', pick.handoff, '--tool-tarball', toolTarball], checkout));
const found = { contentIntegrity: pack.contentIntegrity, tarballIntegrity: pack.tarballIntegrity, packagesToolTarballIntegrity: pack.tool.tarballIntegrity };
const result = Object.fromEntries(Object.entries(found).map(([k, v]) => [k, { expected: spec[k], found: v, outcome: v === spec[k] ? 'MATCH' : 'MISMATCH' }]));
writeFileSync(join(work, 'artifact.json'), JSON.stringify({ name: pack.name, version: pack.version, sourceCommit: head, tarball: pack.tarball, node: process.version, digests: result }, null, 2));
for (const [k, v] of Object.entries(result)) console.log(`${v.outcome} ${k}`);
console.log(`tarball: ${pack.tarball}\nartifact.json: ${join(work, 'artifact.json')}`);
process.exit(Object.values(result).every((v) => v.outcome === 'MATCH') ? 0 : 1);
