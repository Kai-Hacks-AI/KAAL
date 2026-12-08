// Starts an agent session in a scrubbed environment: empty HOME, no credential, only what Node and the agent runtime need.
// Usage: node scripts/scrubbed-env.mjs <workspace-dir> -- <agent command...>   (runs the command there; exits with its status)
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [workspace, dash, ...command] = process.argv.slice(2);
if (!workspace || dash !== '--' || command.length === 0) { console.error('usage: node scripts/scrubbed-env.mjs <workspace-dir> -- <agent command...>'); process.exit(3); }
const env = { PATH: process.env.PATH ?? '', HOME: mkdtempSync(join(tmpdir(), 'rh1-home-')), LANG: 'C.UTF-8', TERM: 'dumb' };
// Allowed through: only what the agent runtime itself needs to reach its model, named in RH1_ALLOW (comma separated). Never a GITHUB or NPM variable, never a KAAL_APP_KEY.
for (const name of (process.env.RH1_ALLOW ?? '').split(',').filter(Boolean)) if (!/GITHUB|NPM|KAAL_APP_KEY/i.test(name) && process.env[name] !== undefined) env[name] = process.env[name];
process.exit(spawnSync(command[0], command.slice(1), { cwd: workspace, env, stdio: 'inherit' }).status ?? 1);
