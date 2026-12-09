// A fake npm program: answers `--version`, records the arguments of anything else to the file named by FAKE_NPM_RECORD, and exits with FAKE_NPM_EXIT.
import { appendFileSync } from 'node:fs';

const args = process.argv.slice(2);
if (args[0] === '--version') { process.stdout.write(`${process.env.FAKE_NPM_VERSION ?? '11.15.0'}\n`); process.exit(0); }
appendFileSync(process.env.FAKE_NPM_RECORD, `${JSON.stringify(args)}\n`);
process.stdout.write('fake npm ran\n');
process.exit(Number(process.env.FAKE_NPM_EXIT ?? 0));
