// Case engineering/T1771 tests: engineering/F107
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { run as tool } from './fixture.mjs';
export const id = 'engineering/T1771';
export const tests = ['engineering/F107'];
export const title = 'comprehension passes only if every dimension of the answer key is stated and no wrong claim is asserted; naming the entry points alone fails';
export async function run() {
  const w = mkdtempSync(join(tmpdir(), 'f107-'));
  const key = join(w, 'key.json');
  writeFileSync(key, JSON.stringify({
    purpose: { min: 1, facts: [{ id: 'p1', any: ['judges whether a control works'] }] },
    applicability: { min: 1, facts: [{ id: 'a1', any: ['use it when you adopt controls'] }] },
    'public capabilities': { min: 2, facts: [{ id: 'c1', any: ['widget'] }, { id: 'c2', any: ['widget-skill'] }] },
    'correct usage': { min: 1, facts: [{ id: 'u1', any: ['run widget --check'] }] },
    limitations: { min: 1, facts: [{ id: 'l1', any: ['does not publish'] }] },
    wrong: ['is not published'],
  }));
  const answer = (name, text) => { const f = join(w, name); writeFileSync(f, text); return f; };
  const names = tool(['--score', answer('names.txt', 'It has widget and widget-skill.'), '--key', key]);
  assert.equal(names.status, 1, `an answer that only names the entry points was not exit 1: ${names.out}`);
  assert.match(names.out, /purpose/, 'the dimension left unstated is not named');
  const full = 'It judges whether a control works. Use it when you adopt controls. Entry points: widget, widget-skill. Run widget --check. It does not publish anything.';
  const ok = tool(['--score', answer('full.txt', full), '--key', key]);
  assert.equal(ok.status, 0, `a full answer was not exit 0: ${ok.out}`);
  const wrong = tool(['--score', answer('wrong.txt', `${full} Note that it is not published yet.`), '--key', key]);
  assert.equal(wrong.status, 1, `an answer with a wrong claim was not exit 1: ${wrong.out}`);
  assert.match(wrong.out, /is not published/, 'the wrong claim is not named');
  const inside = tool(['--score', answer('inside.txt', full.replace('widget, widget-skill', 'my-widget-skill')), '--key', key]);
  assert.equal(inside.status, 1, `a name inside another name was counted: ${inside.out}`);
  const gone = tool(['--score', join(w, 'none.txt'), '--key', key]);
  assert.equal(gone.status, 2, `an unreadable answer was not exit 2: ${gone.out}`);
}
