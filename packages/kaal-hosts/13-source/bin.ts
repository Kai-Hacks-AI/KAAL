#!/usr/bin/env node
// The one command of HOSTS (REQ13): `kaal-hosts verify self`, invoked as every KAAL package invokes its self test, and `kaal-hosts help`.
// Exit codes, in HOSTS' own words: 0 every shipped Case passed, 1 a Case ran and failed, 2 the Cases could not run or did not all run (UNKNOWN), 3 the command was invoked wrongly.
import { verifySelf, type SelfDetail } from './self.ts';

const help = `kaal-hosts - the operating system, Git and GitHub for KAAL packages

Usage:
  kaal-hosts verify self   Run the Cases this package ships against the installed copy (needs Node 24 or later).
                           This checks this machine (operating system) and the GitHub logic against a local fake:
                           not a real GitHub, not the repository.
  kaal-hosts help          Show this text.

Exit codes:
  0  every shipped Case passed
  1  a shipped Case ran and failed
  2  the Cases could not run, or not all of them ran (UNKNOWN)
  3  the command was invoked wrongly
`;

const args = process.argv.slice(2);
if (args.length === 1 && (args[0] === 'help' || args[0] === '--help')) {
  process.stdout.write(help);
} else if (args.length === 2 && args[0] === 'verify' && args[1] === 'self') {
  const result = await verifySelf();
  const detail = result.detail as SelfDetail | undefined;
  process.stdout.write(`${result.outcome}${detail ? ` (${detail.pass} passed, ${detail.fail} failed, ${detail.skipped} did not run, Node ${detail.node})` : ''}\n`);
  for (const d of result.diagnostics) process.stdout.write(`  ${d.code}: ${d.message}\n`);
  if (result.outcome !== 'PASS' && detail) process.stdout.write(`${detail.output}\n`);
  process.exitCode = result.outcome === 'PASS' ? 0 : result.outcome === 'FAIL' ? 1 : 2;
} else {
  process.stderr.write(`Invalid invocation: kaal-hosts ${args.join(' ')}\n\n${help}`);
  process.exitCode = 3;
}
