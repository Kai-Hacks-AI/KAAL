// A fake npm program: answers `--version`, records the arguments of anything else to the file named by FAKE_NPM_RECORD, and exits with FAKE_NPM_EXIT.
import { appendFileSync } from 'node:fs';

const args = process.argv.slice(2);
if (args[0] === '--version') { process.stdout.write(`${process.env.FAKE_NPM_VERSION ?? '11.15.0'}\n`); process.exit(0); }
appendFileSync(process.env.FAKE_NPM_RECORD, `${JSON.stringify(args)}\n`);
process.stdout.write(process.env.FAKE_NPM_STDOUT ?? 'fake npm ran\nstaged with id 5f0e9a52-3c1b-4d6e-8a77-2b9d41c0e8f3\n');
if (process.env.FAKE_NPM_STDERR) process.stderr.write(process.env.FAKE_NPM_STDERR);
process.exit(Number(process.env.FAKE_NPM_EXIT ?? 0));
