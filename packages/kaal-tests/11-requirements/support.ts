import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = import.meta.dirname;
// The package root is one folder up from 11-requirements.
export const pkg = join(here, '..');

// The command a consumer runs is the one the manifest's bin names, `skills/<name>/scripts/<command>.js`, which only Pick makes. A Case runs its source, the same program as erasable TypeScript (Node 24 runs it as it is), found by that name under 13-source.
export function bin(): string {
  const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
  const declared: string = Object.values(manifest.bin as Record<string, string>)[0];
  return join(pkg, '13-source', declared.replace(/\.js$/, '.ts'));
}

export function observe(source: string, name = 'subject.test.mjs'): any {
  const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-case-'));
  const file = join(dir, name);
  writeFileSync(file, source);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, [bin(), 'run', file], { encoding: 'utf8', env, cwd: dir });
  try { return JSON.parse(result.stdout); } catch { return undefined; }
}

export const pass = "import {test} from 'node:test';test('ok',()=>{});";
export const fail = "import {test} from 'node:test';import a from 'node:assert/strict';test('bad',()=>{a.equal(1,2);});";
export const thrown = "import {test} from 'node:test';test('boom',()=>{throw new Error('x');});";
export const skipped = "import {test} from 'node:test';test('s',{skip:true},()=>{});";
export const todo = "import {test} from 'node:test';test('t',{todo:true},()=>{});";
export const empty = "";
export const loadFailure = "import 'node:does-not-exist';";
export const earlyExit = "import {test} from 'node:test';test('a',()=>{process.exit(3);});";
export const failThenCrash = "import {test} from 'node:test';import a from 'node:assert/strict';test('bad',()=>{a.equal(1,2);});test('wait',()=>new Promise((r)=>setTimeout(r,300)));setTimeout(()=>{throw new Error('late crash');},100);";
