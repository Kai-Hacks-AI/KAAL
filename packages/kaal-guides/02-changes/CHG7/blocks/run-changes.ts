// `npm run test:changes`: every test file under `02-changes/` (`03-changes/` later), the Cases of the Changes, release blocks included until `02-releases/` exists (GUIDES CHG7 amendment, from HOSTS CHG9, a temporary bridge), with the runner's
// arguments passed on (for example `--test-reporter=junit`). Exit: the runner's status; 2 when discovery did not finish; 0 with a message when the package has no Change Case.
import { runKind } from './discover.ts';

process.exitCode = runKind('changes', 'test:changes', 'the Cases of the Changes (files under 02-changes)', process.cwd(), process.argv.slice(2));
