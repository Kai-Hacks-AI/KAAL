/*---
id: TC86
guid: 9d0a3b6e-0c5e-4f0f-8d0f-5f3c8d7a41e2
verifies: [7858cfb1-3fe5-41fc-89d5-0d56f5a264e6]
hosts:
  abstraction: os
target: [real]
---*/
// REQ14, on the built package: pack the real tarball, install it with npm into an empty folder, and type-check a TypeScript consumer of the public library with the TypeScript compiler and no local declaration shim.
// Not shipped (it needs `typescript`, a development dependency).
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { makeTempDir, npmEntry, removeTree, runNode } from '@kaihacksai/kaal-hosts';
import type { RunDetail } from '@kaihacksai/kaal-hosts';

const pkgDir = fileURLToPath(new URL('../', import.meta.url));
const built = existsSync(new URL('../dist/13-source/index.d.ts', import.meta.url));
const skip = built ? undefined : 'UNKNOWN: the package is not built (npm run build)';
const typesRoot = dirname(dirname(createRequire(import.meta.url).resolve('@types/node/package.json')));

const consumerGood = `
import { runArgv, inspectPath, checkGitHubApp, HostsError } from '@kaihacksai/kaal-hosts';
import type { Done, RunDetail, PathInfo } from '@kaihacksai/kaal-hosts';
const ran: Done = runArgv('node', ['--version']);
const run = ran.detail as RunDetail;
const bytes: Buffer = run.stdout;
const status: number | null = run.status;
const info = inspectPath('.').detail as PathInfo;
const kind: 'file' | 'folder' | 'link' | 'other' | 'absent' = info.kind;
const outcome: 'PASS' | 'FAIL' | 'UNKNOWN' = checkGitHubApp({ app: 'x', declarations: 'y' }).outcome;
function usage(e: unknown): string | undefined { return e instanceof HostsError ? e.code : undefined; }
export { bytes, status, kind, outcome, usage };
`;
const consumerBad = `
import { runArgv } from '@kaihacksai/kaal-hosts';
runArgv(1);
const n: number = runArgv('node').outcome;
export { n };
`;

function installed(t: TestContext): string | undefined {
  const entry = npmEntry();
  if (entry.outcome !== 'PASS') { t.skip('UNKNOWN: npm was not found next to this Node'); return undefined; }
  const npm = (args: string[], cwd: string) => { const r = runNode((entry.detail as { entry: string }).entry, args, { cwd }); const d = r.detail as RunDetail; assert.equal(d.status, 0, `npm ${args.join(' ')}: ${d.stderr.toString()}`); return d.stdout.toString('utf8'); };
  const root = (makeTempDir('hosts-tc86-').detail as { path: string }).path;
  t.after(() => removeTree(root));
  const packed = join(root, 'packed'); mkdirSync(packed);
  const name = (JSON.parse(npm(['pack', '--pack-destination', packed, '--ignore-scripts', '--json'], pkgDir)) as { filename: string }[])[0]!.filename;
  const consumer = join(root, 'consumer'); mkdirSync(consumer);
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));
  npm(['install', join(packed, name.replace(/^.*[\\/]/, '')), '--offline', '--ignore-scripts', '--no-audit', '--no-fund'], consumer);
  return consumer;
}

function check(consumer: string, file: string, source: string): string[] {
  writeFileSync(join(consumer, file), source);
  const program = ts.createProgram([join(consumer, file)], {
    strict: true, noEmit: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022,
    types: ['node'], typeRoots: [typesRoot], skipLibCheck: false,
  });
  return ts.getPreEmitDiagnostics(program).map((d) => `TS${d.code} ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
}

test('TC86 verifies REQ14: a TypeScript consumer type-checks against the installed tarball with no local shim, and a wrong call is a type error', { skip }, (t) => {
  const consumer = installed(t);
  if (!consumer) return;
  const manifest = JSON.parse(readFileSync(join(consumer, 'node_modules', '@kaihacksai', 'kaal-hosts', 'package.json'), 'utf8')) as { exports: { '.': { types?: string } } };
  assert.ok(manifest.exports['.'].types, 'exports names the declarations');
  assert.ok(existsSync(join(consumer, 'node_modules', '@kaihacksai', 'kaal-hosts', manifest.exports['.'].types!)), 'the declarations are in the tarball');
  const shims = readdirSync(consumer).filter((n) => n.endsWith('.d.ts'));
  assert.deepEqual(shims, [], 'no local declaration file stands in for the package');
  assert.deepEqual(check(consumer, 'good.ts', consumerGood), []);
  const bad = check(consumer, 'bad.ts', consumerBad);
  assert.ok(bad.some((m) => m.startsWith('TS2345')), `a wrong argument is a type error: ${bad.join(' | ')}`);
  assert.ok(bad.some((m) => m.startsWith('TS2322')), `a wrong result type is a type error: ${bad.join(' | ')}`);
});
