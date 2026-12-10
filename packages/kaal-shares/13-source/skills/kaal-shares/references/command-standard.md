# The standard test of a command (`kaal-shares verify command`)

SHARES judges; it never runs a target. A consumer decides which commands are targets, runs three invocations of each and passes the captured runs on standard input:

```json
{
  "kind": "deterministic",
  "help":   { "exit": 0, "stdout": "<what the help invocation printed>" },
  "result": { "exit": 0, "stdout": "<what the result-producing invocation printed>" },
  "misuse": { "exit": 3, "stdout": "<what the wrong use printed>" }
}
```

`exit` is the process exit code (null if there was none) and `stdout` the captured standard output. All three runs are required.

## The three checks

1. The help run exits 0 and prints something. Its wording is never read.
2. The result run is a reported result: its last output line is one conforming `kaal-shares/result@1` of the declared `kind` and the exit code is the one that result requires.
3. The misuse run is a reported `ERROR` with exit 3: incorrect invocation is part of every command contract.

## Outcome

PASS when all three hold; FAIL when any supplied run does not conform (each named in `diagnostics`); UNKNOWN when a run is missing or unreadable, or standard input is empty; ERROR (exit 3) when the input is not the object above. Adding a target changes the consumer's configuration, never SHARES.
