// Prints the command prefix that starts an agent session in a scrubbed environment: empty HOME, no credential, only what Node and the agent runtime need.
// Usage: node scripts/scrubbed-env.mjs <consumer-dir> -- <agent command...>   (runs the command; exits with its status)
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [consumer, dash, ...command] = process.argv.slice(2);
if (!consumer || dash !== '--' || command.length === 0) { console.error('usage: node scripts/scrubbed-env.mjs <consumer-dir> -- <agent command...>'); process.exit(2); }
const env = { PATH: process.env.PATH ?? '', HOME: mkdtempSync(join(tmpdir(), 'rh2-home-')), LANG: 'C.UTF-8', TERM: 'dumb' };
// Allowed through: whatever the agent runtime itself needs to reach its model, named explicitly in RH2_ALLOW (comma separated). Never a GITHUB or NPM variable.
for (const name of (process.env.RH2_ALLOW ?? '').split(',').filter(Boolean)) if (!/GITHUB|NPM/i.test(name) && process.env[name] !== undefined) env[name] = process.env[name];
process.exit(spawnSync(command[0], command.slice(1), { cwd: consumer, env, stdio: 'inherit' }).status ?? 1);
