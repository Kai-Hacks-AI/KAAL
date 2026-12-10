---
name: kaal-shares
description: Make a command speak the common KAAL command contract (exit codes 0 to 3 and one JSON result line) and verify that it does. Use when writing or changing a command that reports PASS, FAIL, UNKNOWN or ERROR, or when asked whether a command conforms.
---

# KAAL SHARES

SHARES is the one place that says how a KAAL command reports. Point to it; do not copy its vocabulary, exit codes or result shape into your own documentation or code comments. The authoritative statement is the command's own help:

```sh
npx kaal-shares help
```

## Make a command conform

1. Import the library: `import { createResult, serialize, exitCodeOf } from '@kaihacksai/kaal-shares'`.
2. Decide what happened and build the result with `createResult({ tool, kind, execution, outcome, diagnostics })`. Use `kind: 'deterministic'` for a tool that observed something and `kind: 'judgement'` (with a `conclusion`, no `outcome`) for a reviewer's words.
3. Keep three things apart:
   - the command did not run properly, for example it was invoked wrongly (a missing or malformed argument) or its own setup is broken: `execution: 'ERROR'`, no outcome. This is a problem with running the command, not a finding about its subject;
   - the command ran and found a problem: `execution: 'COMPLETED'`, `outcome: 'FAIL'`;
   - the command ran correctly but could not tell about its subject (the thing it was pointed at is missing or unreadable, evidence incomplete): `outcome: 'UNKNOWN'`. Never turn UNKNOWN into PASS or FAIL. If your evidence is invalid or incomplete, say so in `evidence` and let `createResult` decide.
4. Always give `diagnostics`, a list of `{ code, message }` objects (both strings, not plain strings), that tell a person why.
5. Print `serialize(result)` as the last line of standard output and exit with `exitCodeOf(result)`. Do not choose exit codes yourself. A script that cannot import the library can read an exit code back with `outcomeOfExit(code, kind)`.
6. Answer `help`, `--help` and `-h` with `isHelpRequest(args)` and `helpText({ command, purpose, usage, examples })`, exit 0, no result line.

## Verify a command's result

Give the command's last output line to `verify result` on standard input (it reads no file) and say which exit code the command returned:

```sh
<the command> | tail -n 1 | npx kaal-shares verify result --exit <the exit code the command returned>
```

`verify result` is itself a SHARES command: exit 0 means the result conforms, 1 means it does not, 2 means there was nothing to read (unknown), 3 means `verify result` was misused. Read its diagnostics and fix what it names. If `verify result` is UNKNOWN or ERROR, report that. Do not call the command conforming.

`kaal-shares verify self` tests the installed SHARES itself: it runs the Cases the Skill ships and reports one result (PASS, FAIL, UNKNOWN or ERROR). A capability that cannot start produces no result, so a consumer runs a capability with `interpretRun({ exit, stdout })` to tell a failed invocation (ERROR) from a reported FAIL.

`problemsOf(value)` lists, in code, why a value does not conform.

## What SHARES does not do

It does not judge a capability's domain evidence, run other commands, aggregate several results, or decide what a result means to its consumer. The consumer decides that.
