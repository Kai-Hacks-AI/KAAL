// Case controls/T2292 tests: controls/F305
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2292';
export const tests = ['controls/F305'];
export const title = 'A247 states the supplier and consumer split of the ledger: what Controls supplies (the judgement, the format, the contract, the guide), what the consumer owns (Definitions, Work, parameters, policy, authorization, where the Reports live), Hosting for mechanics, detective apart from preventive, and Services of any kind without deciding what the Service Actor is responsible for';
export function run() {
  const t = readFileSync(join(pkg, '03-architecture/A247-supplier-and-consumer-of-the-ledger/A247.md'), 'utf8');
  for (const x of ['Supplier (Controls)', 'Consumer', 'Hosting', 'judgeRunLedger', 'formatReport', 'parseLedger', 'references/ledger.md']) assert.ok(t.includes(x), `missing: ${x}`);
  assert.match(t, /hardcodes no consumer policy/); assert.match(t, /owns the content, the context and the state/);
  assert.match(t, /detective/); assert.match(t, /preventive/); assert.match(t, /Neither replaces the other/);
  assert.match(t, /online or offline/); assert.match(t, /not decided by this PLAN/);
  const m = t.match(/```json relations\n([\s\S]*?)\n```/); assert.ok(m, 'no relations record');
  const r = JSON.parse(m[1]);
  assert.equal(r.supplier.hardcodes_consumer_policy ?? r.supplier['hardcodes-consumer-policy'], false);
  assert.equal(r.consumer['reinvents-supplied-services'], false);
  assert.equal(r.enforcement['replaces-judgement'], false);
  assert.equal(r.services['service-actor-responsibilities'], 'not-decided');
  assert.equal(r.judgement.type, 'detective'); assert.equal(r.enforcement.type, 'preventive');
}
