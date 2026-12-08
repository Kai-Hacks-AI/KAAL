// `npm run test:source`: every test file of the package except the Cases of the Changes (the files under a `gaps` or `blocks` folder), which `test:changes` (gaps) and `test:releases` (blocks) run
// (CHG9 Amendments 5 and 6, a temporary bridge). The runner's own TAP summary is the strict evidence: any skip, todo or cancel in what runs is still a failure.
// Never silent: what it leaves out is printed, with the count. Exit: the runner's status, 2 when it cannot tell (discovery incomplete, or nothing to run).
import { discover, kindOf, runTests } from './discover.ts';

const found = discover(process.cwd());
const left = found.files.filter((f) => kindOf(f) !== 'source');
const files = found.files.filter((f) => kindOf(f) === 'source');
process.stderr.write(`test:source: ${files.length} test file(s) run; ${left.length} left out (under gaps or blocks, run by test:changes and test:releases)\n`);
for (const f of left) process.stderr.write(`  left out: ${f}\n`);
if (!found.complete || files.length === 0) {
  process.stderr.write(`test:source: cannot tell: ${found.complete ? 'no test file to run' : 'the runner did not finish discovering the test files'}\n`);
  process.exitCode = 2;
} else {
  process.exitCode = runTests(files, process.argv.slice(2), process.cwd());
}
