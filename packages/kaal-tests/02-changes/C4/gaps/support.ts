import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';
import assert from 'node:assert/strict';

const here = import.meta.dirname;
const pkg = join(here, '..', '..', '..');

function list(text: string | undefined): string[] {
  return (text ?? '').split(',').map((s) => s.trim()).filter(Boolean);
}

function frontmatter(file: string): Record<string, string> {
  const text = readFileSync(file, 'utf8');
  const m = text.match(/^(?:\/\*---\n|---\n)([\s\S]*?)\n(?:---\*\/|---)/);
  const out: Record<string, string> = {};
  for (const line of (m?.[1] ?? '').split('\n')) {
    const kv = line.match(/^(\w+):\s*\[?(.*?)\]?\s*$/);
    if (kv) out[kv[1]] = kv[2];
  }
  return out;
}

function targetCases(): string[] {
  return readdirSync(pkg, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.test.ts') && !f.includes('node_modules') && !f.startsWith('dist'))
    .filter((f) => f.startsWith('11-requirements' + sep) || f.split(sep).some((p) => p === 'test-cases' || p === 'unit-tests'))
    .map((f) => join(pkg, f));
}

// A gap is closed when every target it names has a target Case and every such Case passes.
// It is open while a target Case is RED or a target has no Case.
export function assertGapClosed(gapFile: string): void {
  const gap = frontmatter(join(here, gapFile));
  const targets = list(gap.targets);
  assert.ok(targets.length > 0, 'the gap names its targets');
  const cases = targetCases().map((file) => ({ file, verifies: list(frontmatter(file).verifies) }));
  for (const target of targets) {
    const mine = cases.filter((c) => c.verifies.includes(target));
    assert.ok(mine.length > 0, `target ${target} has a Case`);
    for (const c of mine) {
      const env = { ...process.env };
      delete env.NODE_TEST_CONTEXT;
      const r = spawnSync(process.execPath, ['--test', c.file], { encoding: 'utf8', env });
      assert.equal(r.status, 0, `the target Case ${c.file} is GREEN`);
    }
  }
}
