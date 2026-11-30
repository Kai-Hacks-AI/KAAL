// Case controls/T1946 tests: controls/F255
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { NOT_PORTABLE, STRATEGIES, TYPES, parseTree, read, refs, section, typesOf } from './tree.mjs';
export const id = 'controls/T1946';
export const tests = ['controls/F255'];
export const title = 'each of the four strategy references has the six sections in order and lists as eligible exactly the types the diagram leads on to from its strategy, drift keeps detecting and correcting apart, ratchet and drift do not name each other, and none depends on a particular control, record or repository path';
const SECTIONS = ['Purpose and applicability', 'Eligible control types', 'Required declarations and evidence', 'How to apply it', 'How outcomes are judged', 'Completion, transition or retirement'];
export async function run() {
  assert.ok(existsSync(join(refs, 'strategy-selection.md')), 'references/strategy-selection.md is absent');
  const t = parseTree(read(join(refs, 'strategy-selection.md')));
  assert.equal(t.error, undefined, t.error);
  for (const [s, file] of Object.entries(STRATEGIES)) {
    assert.ok(existsSync(join(refs, file)), `${file} is absent`);
    const text = read(join(refs, file));
    const heads = [...text.matchAll(/^## (.*)$/gm)].map((m) => m[1]);
    let at = -1;
    for (const h of SECTIONS) { const i = heads.indexOf(h, at + 1); assert.ok(i > at, `${file} lacks the section "${h}" in order`); at = i; }
    const eligible = section(text, 'Eligible control types').split('\n').filter((l) => /^- \*\*/.test(l)).map((l) => /^- \*\*([^*]+)\*\*/.exec(l)[1].toLowerCase());
    assert.deepEqual([...eligible].sort(), [...typesOf(t.edges, s)].sort(), `${file} lists eligible types that differ from the diagram`);
    eligible.forEach((e) => assert.ok(TYPES.includes(e), `${file} lists the type "${e}"`));
    assert.doesNotMatch(text, NOT_PORTABLE, `${file} depends on a particular control, record or repository path`);
  }
  // independence
  assert.doesNotMatch(read(join(refs, 'modes.md')), /drift/i, 'modes.md names drift');
  assert.doesNotMatch(read(join(refs, 'drift.md')), /ratchet/i, 'drift.md names a ratchet');
  // drift keeps detecting and correcting apart
  const drift = read(join(refs, 'drift.md'));
  const det = section(drift, 'Detecting divergence');
  const cor = section(drift, 'Authorised correction');
  assert.ok(det && cor, 'drift.md lacks "Detecting divergence" or "Authorised correction"');
  assert.match(det, /detective/i, 'Detecting divergence does not speak of the detective control');
  assert.doesNotMatch(det, /corrective/i, 'Detecting divergence speaks of the corrective control');
  assert.match(cor, /corrective/i, 'Authorised correction does not speak of the corrective control');
  assert.match(cor, /carried out as a Change/, 'Authorised correction does not say it is carried out as a Change');
  assert.match(cor, /identity/i, 'Authorised correction does not name the identity that acts');
}
