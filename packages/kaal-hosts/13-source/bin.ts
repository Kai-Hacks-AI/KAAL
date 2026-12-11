#!/usr/bin/env node
// The one command of HOSTS (REQ13): `kaal-hosts verify self`, invoked as every KAAL package invokes its self test, and `kaal-hosts help`.
// Exit codes, in HOSTS' own words: 0 every shipped Case passed, 1 a Case ran and failed, 2 the Cases could not run or did not all run (UNKNOWN), 3 the command was invoked wrongly.
import { findMachinery, type MachineryDetail } from './machinery.ts';
import { abstractions, verifySelf, type SelfDetail } from './self.ts';

const help = `kaal-hosts - the operating system, Git and GitHub for KAAL packages

Usage:
  kaal-hosts verify self [--abstraction os|github|npmjs]
                           Run the Cases this package ships against the installed copy (needs Node 24 or later).
                           This checks this machine (operating system) and the GitHub logic against a local fake:
                           not a real GitHub or registry, not the repository. With --abstraction only the shipped Cases that
                           touch that abstraction run (os: the operating system, github: GitHub against a fake, npmjs: the npm registry against a fake).
  kaal-hosts verify standard <subject-folder>...
                           The standard Test "machinery only through HOSTS": read the JavaScript and TypeScript source of each folder you name and
                           report every direct use of the operating system, Git, GitHub, npm or tar, one line each (kind, file, line).
                           The folders come only from you; HOSTS reads no list. It runs nothing of the subject.
  kaal-hosts help          Show this text.

Exit codes:
  0  every shipped Case passed (verify standard: no finding)
  1  a shipped Case ran and failed (verify standard: a finding)
  2  the Cases could not run, or not all of them ran; a folder could not be read or held no source (UNKNOWN)
  3  the command was invoked wrongly
`;

const args = process.argv.slice(2);
if (args.length === 1 && (args[0] === 'help' || args[0] === '--help')) {
  process.stdout.write(help);
} else if (args[0] === 'verify' && args[1] === 'self' && (args.length === 2 || (args.length === 4 && args[2] === '--abstraction' && (abstractions as readonly string[]).includes(args[3]!)))) {
  const result = await verifySelf(args.length === 4 ? { abstraction: args[3]! } : {});
  const detail = result.detail as SelfDetail | undefined;
  process.stdout.write(`${result.outcome}${detail ? ` (${detail.pass} passed, ${detail.fail} failed, ${detail.skipped} did not run, Node ${detail.node})` : ''}\n`);
  for (const d of result.diagnostics) process.stdout.write(`  ${d.code}: ${d.message}\n`);
  if (result.outcome !== 'PASS' && detail) process.stdout.write(`${detail.output}\n`);
  process.exitCode = result.outcome === 'PASS' ? 0 : result.outcome === 'FAIL' ? 1 : 2;
} else if (args[0] === 'verify' && args[1] === 'standard' && args.length >= 3 && args.slice(2).every((a) => !a.startsWith('-'))) {
  const result = findMachinery(args.slice(2));
  process.stdout.write(`${result.outcome}\n`);
  for (const s of (result.detail as MachineryDetail).subjects) for (const f of s.findings) process.stdout.write(`  ${f.kind} ${s.folder}/${f.file}:${f.line}: ${f.text}\n`);
  for (const d of result.diagnostics) if (!d.code.startsWith('machinery-')) process.stdout.write(`  ${d.code}: ${d.message}\n`);
  process.exitCode = result.outcome === 'PASS' ? 0 : result.outcome === 'FAIL' ? 1 : 2;
} else {
  process.stderr.write(`Invalid invocation: kaal-hosts ${args.join(' ')}\n\n${help}`);
  process.exitCode = 3;
}
