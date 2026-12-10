// `npm run test:releases`: every test file under `02-releases/`, empty until the release blocks move there (CHG9 Amendments 5 to 7, a temporary bridge), with the
// runner's arguments passed on. Exit: the runner's status; 2 when discovery did not finish; 0 with a message when the package has no `02-releases/` file.
import { runKind } from './discover.ts';

process.exitCode = runKind('releases', 'test:releases', 'the release blocks (files under 02-releases)', process.cwd(), process.argv.slice(2));
