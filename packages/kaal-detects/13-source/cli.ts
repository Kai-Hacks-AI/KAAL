#!/usr/bin/env node
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';
import { listDefects } from './index.js';

const help = helpText({
  command: 'kaal-detects',
  purpose: [
    'the concept of a Defect and of hotfix work. It reads, executes nothing and judges nothing.',
    '',
    'A Defect is one record (id BUG<n>, guid, declared elements, side) plus a known-red list. A Case verifies the Defect guid.',
    'Hotfix work closes exactly one Defect: the Defect is recorded and its RED is demonstrated before the fix; the change',
    'touches only declared elements (granular, path#element) on the declared side, content (what is moved) or machinery',
    '(what is moving); it travels alone. A Defect is closed only on evidence that its verifying Cases turned GREEN and its',
    'known-red entries are removed. An element or side that cannot be identified is UNKNOWN. Judging belongs to CONTROLS,',
    'observing Cases to TESTS; the consumer owns storage, delivery and policy.',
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
