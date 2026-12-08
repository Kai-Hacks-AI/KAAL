// `npm run test:changes`: exactly the test files under a `gaps` folder, the gap Cases of the Changes (CHG9 Amendments 5 and 6, a temporary bridge), with the runner's
// arguments passed on (for example `--test-reporter=junit`). Exit: the runner's status; 2 when discovery did not finish; 0 with a message when the package has no gap Case.
import { runKind } from './discover.ts';

process.exitCode = runKind('changes', 'test:changes', 'the gap Cases (files under gaps)', process.cwd(), process.argv.slice(2));
