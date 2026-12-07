#!/usr/bin/env node
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';
import { listDefects } from './index.js';

const help = helpText({
  command: 'kaal-detects',
  purpose: [
    'the concept of a Defect: its declaration, scope and evidence. It reads, executes nothing and judges nothing.',
    '',
    'A Defect is one record (id BUG<n>, guid, declared elements, side) plus a known-red list. A Case verifies the Defect guid.',
    'Scope: a correction may change only the declared elements (granular, path#element), compared as content. The side is',
    'content (what is moved) or machinery (what is moving); a side that does not match where the differing elements are is',
    'not PASS, and an element or side that cannot be identified is UNKNOWN.',
    'Evidence: a Defect exists when it is recorded and its verifying Cases are RED before the correction, with known-red',
    'entries. It is resolved only when the same Cases are GREEN after the correction and its known-red entries are removed;',
    'removing entries alone is not resolution. RED before and GREEN after apply regardless of the Change strategy.',
    'Admitting an emergency Change, its permitted scope and its isolation belong to CHANGES; judging machinery belongs to',
    'CONTROLS and observing Cases to TESTS. Where records are stored and delivered is the consumer\'s policy.',
  ].join('\n'),
  usage: 'kaal-detects list <15-defects folder>',
  examples: ['kaal-detects list engineering/.kaal/15-defects'],
});

const args = process.argv.slice(2);
if (isHelpRequest(args) || args.length === 0) {
  process.stdout.write(help);
  process.exit(0);
}
const [command, folder, ...extra] = args;
let result;
if (command !== 'list' || !folder || extra.length > 0) {
  result = createResult({ tool: 'kaal-detects', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: "usage: kaal-detects list <folder>; run 'kaal-detects help'" }] });
} else {
  try {
    const { defects, unreadable } = listDefects(folder);
    result = createResult({
      tool: 'kaal-detects',
      kind: 'deterministic',
      execution: 'COMPLETED',
      outcome: unreadable.length === 0 ? 'PASS' : 'UNKNOWN',
      diagnostics: unreadable.map((u) => ({ code: 'DEFECT_UNREADABLE', message: `${u.id}: ${u.reason}` })),
      detail: { defects, unreadable },
    });
  } catch {
    result = createResult({ tool: 'kaal-detects', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'FOLDER_UNREADABLE', message: 'the folder cannot be read' }] });
  }
}
process.stdout.write(`${serialize(result)}\n`);
process.exit(exitCodeOf(result));
