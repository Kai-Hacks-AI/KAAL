// `npm run test:source`: the package test without the release blocks (CHG9 Amendment 4, a temporary bridge). The TAP output is the node test runner's own, so its
// summary is the strict evidence: a release block is not run and not counted, and every other skip, todo or cancel is still counted. `test:excluded` lists what is left out.
import { spawnSync } from 'node:child_process';
import { releaseBlockPattern } from './release-blocks.ts';

const { NODE_TEST_CONTEXT: _context, ...env } = process.env;
const done = spawnSync(process.execPath, ['--test', `--test-skip-pattern=${releaseBlockPattern}`, ...process.argv.slice(2)], { stdio: 'inherit', env });
process.exitCode = done.status ?? 2;
