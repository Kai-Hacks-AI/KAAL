// `npm run test:changes`: exactly the test files under a `gaps` or `blocks` folder, the Cases of the Changes (CHG9 Amendment 5, a temporary bridge), with the
// same runner and arguments as `test:source`. Exit: the runner's status, 2 when it cannot tell. A package with no such file has nothing to run and says so.
import { discover, inChanges, runTests } from './discover.ts';

const found = discover(process.cwd());
const files = found.files.filter(inChanges);
process.stderr.write(`test:changes: ${files.length} test file(s) run, those under gaps or blocks; the others are run by test:source\n`);
if (!found.complete) {
  process.stderr.write('test:changes: cannot tell: the runner did not finish discovering the test files\n');
  process.exitCode = 2;
} else if (files.length === 0) {
  process.stderr.write('test:changes: no Case of a Change in this package\n');
} else {
  process.exitCode = runTests(files, process.argv.slice(2), process.cwd());
}
