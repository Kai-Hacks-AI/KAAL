// Case engineering/T2312 tests: engineering/F281
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const FILE = join(repo, 'engineering/14-operations/jobs/definitions.json');
const load = () => { assert.ok(existsSync(FILE), 'engineering/14-operations/jobs/definitions.json does not exist'); const j = JSON.parse(readFileSync(FILE, 'utf8')); assert.equal(j.schema, 'kaal-engineering/job-definitions@1'); return j.definitions; };
const walk = (dir) => readdirSync(dir).flatMap((n) => { if (n === 'node_modules' || n === '.git') return []; const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const frontmatter = (t, k) => t.match(new RegExp(`^${k}: (.*)$`, 'm'))?.[1]?.trim();

export const id = 'engineering/T2312';
export const tests = ['engineering/F281'];
export const title = 'every Job Definition conforms semantically to the Job Template revision it references: every required role is bound to exactly one Control whose record suits the role, with a Case, and a name or a CTL7 plus another value is not enough';
export async function run() {
  const defs = load();
  const ids = new Set(defs.map((d) => d.id));
  const cases = [...walk(join(repo, 'engineering')), ...walk(join(repo, 'packages'))].filter((f) => /T\d+\.(test|red)\.mjs$/.test(f));
  for (const d of defs) {
    const src = join(repo, d.template.source);
    assert.ok(existsSync(src), `${d.id}: the Template at ${d.template.source} does not exist`);
    const tpl = JSON.parse(readFileSync(src, 'utf8'));
    assert.equal(tpl.id, d.template.id, `${d.id}: the Template id differs from the reference`);
    assert.equal(String(tpl.revision), String(d.template.revision), `${d.id}: the Template revision differs from the reference`);
    assert.ok(Array.isArray(tpl.roles) && tpl.roles.length > 0, `${d.id}: the Template names no roles`);
    const bound = d.roles ?? {};
    assert.deepEqual(Object.keys(bound).sort(), tpl.roles.map((r) => r.name).sort(), `${d.id}: every required role is bound exactly once, none extra`);
    for (const r of tpl.roles) {
      const b = bound[r.name];
      assert.ok(b && typeof b.control === 'string' && b.control, `${d.id}: role ${r.name} has no configured Control`);
      const [cap, ctl] = b.control.split('/');
      const rec = join(repo, 'engineering/release-management/04-controls');
      const dirs = existsSync(rec) ? readdirSync(rec).filter((n) => n.startsWith(`${ctl}-`)) : [];
      assert.ok(dirs.length === 1, `${d.id}: the record of ${b.control} (role ${r.name}) does not exist`);
      const text = readFileSync(join(rec, dirs[0], `${ctl}.md`), 'utf8');
      assert.equal(frontmatter(text, 'type'), r.requires.type, `${d.id}: ${b.control} is not of the type role ${r.name} requires`);
      if (r.requires.strategy) assert.equal(frontmatter(text, 'strategy'), r.requires.strategy, `${d.id}: ${b.control} does not use the strategy role ${r.name} requires`);
      const num = b.case?.match(/^[a-z]+\/T(\d+)$/)?.[1];
      assert.ok(num && cases.some((f) => new RegExp(`T${num}\\.(test|red)\\.mjs$`).test(f)), `${d.id}: role ${r.name} names no existing Case that exercises ${b.control}`);
    }
    for (const b of Object.values(bound)) assert.ok(!ids.has(b.control), `${d.id}: names a Definition as a Control`);
  }
}
