// `npm run test:releases`: exactly the test files under a `blocks` folder, the release blocks of the Changes (CHG9 Amendments 5 and 6, a temporary bridge), with the
// runner's arguments passed on. Exit: the runner's status; 2 when discovery did not finish; 0 with a message when the package has no release block.
import { runKind } from './discover.ts';

process.exitCode = runKind('releases', 'test:releases', 'the release blocks (files under blocks)', process.cwd(), process.argv.slice(2));
