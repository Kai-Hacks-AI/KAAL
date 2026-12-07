// Step 1. Pick and Pack the BOOTS tarball from this checkout with PACKAGES, and record its digest. Publishes nothing.
// Usage: node scripts/pack.mjs <runId>      (needs Node >=24 and npm; works offline)
import { cpSync, rmSync } from 'node:fs';
import { basename } from 'node:path';
import { bootsRoot, packagesRoot, existsSync, join, mkdirSync, npm, readJson, run, sha256, treeDigest, workDir, runDir, writeJson } from './lib.mjs';

const runId = process.argv[2];
if (!runId) { console.error('usage: node scripts/pack.mjs <runId>'); process.exit(2); }
if (Number(process.versions.node.split('.')[0]) < 24) { console.error('Node >=24 is required'); process.exit(2); }
const work = workDir(runId);
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

const pack = (source, dest) => {
  const [info] = JSON.parse(run(npm, ['pack', '--offline', '--ignore-scripts', '--json', '--pack-destination', dest], source).stdout);
  return join(dest, info.filename);
};

// The PACKAGES tool, installed from its own tarball (as BOOTS' own Cases do), then Pick and Pack through its CLI.
const packagesSource = join(work, 'packages-source');
cpSync(packagesRoot, packagesSource, { recursive: true, filter: (p) => basename(p) !== 'node_modules' });
run(npm, ['ci', '--ignore-scripts', '--workspaces=false', '--no-audit', '--no-fund'], packagesSource);
const toolTarball = pack(packagesSource, work);
const tool = join(work, 'tool');
mkdirSync(tool, { recursive: true });
run(npm, ['install', '--offline', '--ignore-scripts', '--no-save', '--package-lock=false', '--cache', join(work, 'tool-cache'), toolTarball], tool);
const cli = join(tool, 'node_modules', '@kaihacksai', 'kaal-packages', 'skills', 'kaal-packages', 'scripts', 'kaal-packages.mjs');
// Pick works on a clean copy of BOOTS with its locked dependencies installed (the bundled SHARES), so the checkout stays untouched.
const bootsSource = join(work, 'boots-source');
cpSync(bootsRoot, bootsSource, { recursive: true, filter: (p) => !['node_modules', 'dist', '20-learnings'].includes(basename(p)) });
run(npm, ['ci', '--ignore-scripts', '--workspaces=false', '--no-audit', '--no-fund'], bootsSource);
const picked = JSON.parse(run(process.execPath, [cli, 'pick', bootsSource], work).stdout);
const packed = JSON.parse(run(process.execPath, [cli, 'pack', picked.handoff, '--tool-tarball', toolTarball], work).stdout);
const boots = join(work, 'kaal-boots.tgz');
cpSync(packed.tarball, boots);

// The sample package a consumer installs a Skill from (a fixture of BOOTS' own Cases).
const fixtureSource = join(bootsRoot, '11-requirements', 'fixtures', 'skill-package');
const fixture = join(work, 'fixture-skill-package.tgz');
cpSync(pack(fixtureSource, work), fixture);

const manifest = readJson(join(bootsRoot, 'package.json'));
writeJson(join(runDir(runId), 'artifact.json'), {
  schema: 'kaal-boots/rh2-artifact@1',
  package: manifest.name,
  version: manifest.version,
  source: { commit: run('git', ['rev-parse', 'HEAD'], bootsRoot).stdout, packagesCommit: run('git', ['rev-parse', 'HEAD'], packagesRoot).stdout },
  tarball: { file: 'kaal-boots.tgz', sha256: sha256(boots), integrity: packed.integrity ?? null },
  skill: { name: 'kaal-boots', digest: `sha256:${treeDigest(join(bootsRoot, 'skills', 'kaal-boots'))}` },
  tool: { file: basename(toolTarball), sha256: sha256(toolTarball) },
  fixture: { file: 'fixture-skill-package.tgz', sha256: sha256(fixture) },
  node: process.version,
  work,
});
console.log(JSON.stringify({ runId, work, tarball: boots, sha256: sha256(boots) }));
