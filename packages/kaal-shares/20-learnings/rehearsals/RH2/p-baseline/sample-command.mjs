// Deterministic P baseline (arm P): a reference implementation of the sample command that speaks the SHARES contract
// through the installed library only. It is scored by the same scorer as the agents' commands. Usage: node sample-command.mjs <file>
import { readFileSync } from 'node:fs';
import { createResult, serialize, exitCodeOf, isHelpRequest, helpText } from '@kaihacksai/kaal-shares';

const args = process.argv.slice(2);
if (isHelpRequest(args)) {
  console.log(helpText({ command: 'sample-command', purpose: 'Report whether a file has content.', usage: 'sample-command <file>', examples: ['sample-command notes.txt'] }));
  process.exit(0);
}
const finish = (input) => {
  const result = createResult({ tool: 'sample-command', kind: 'deterministic', ...input });
  console.log(serialize(result));
  process.exit(exitCodeOf(result));
};
if (args.length !== 1) finish({ execution: 'ERROR', diagnostics: [{ code: 'usage', message: 'usage: sample-command <file>' }] });
let text;
try { text = readFileSync(args[0], 'utf8'); } catch {
  finish({ execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics: [{ code: 'file-unreadable', message: `cannot read file: ${args[0]}` }] });
}
if (text.trim() === '') finish({ execution: 'COMPLETED', outcome: 'FAIL', diagnostics: [{ code: 'empty-file', message: `file is empty: ${args[0]}` }] });
finish({ execution: 'COMPLETED', outcome: 'PASS', diagnostics: [{ code: 'has-content', message: 'file has content' }] });
