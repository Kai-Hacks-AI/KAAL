# Skill script contract: Requirements

Each Requirement names, in brackets, the Intents it serves.

## Nonfunctional

- **core/N36** [core/I54, core/I55]: The contract and its judge are pure and deterministic. The judge takes data only, imports nothing, and a report it cannot read is `unknown` with the fact named, never a pass (core/N34). The package judged takes no dependency on Core: the contract is met by behaviour, and the evidence is an observed report.

## Functional

- **core/F147** [core/I54, core/I55]: A Definition `Skill Script Contract` sits beside `CASE`, typed by `KAAL Definition`, in `payload/core/`. It states five rules for a Skill script that is a command: (1) it is `skills/<skill>/scripts/<command>.mjs`, the command is a lowercase kebab-case name, and one file is one command; (2) it exports its pure function and runs as a command only when invoked directly; (3) its exit code is 0 for `PASS`, 1 for `FAIL` and 2 for `UNKNOWN`, which includes unreadable input and a usage error; (4) with `--json` it prints exactly one JSON object `{ verdict, cause, recovery }` and without it the same facts as text, and both forms are verbose on success and on failure, a failure naming its cause and a corrective action; (5) it reads files through Hosting and runs no git itself. It types nothing, and adding it changes neither the Kernel's bytes nor any existing id.
- **core/F148** [core/I55]: `judgeScriptReport(report)`, exported from `kaal-core/skill-script-contract`, takes one observed run `{ command, exit, json, stdout }` and returns `{ verdict, findings }`. `pass` has no findings. A finding names a `rule`: `name` (the command is not lowercase kebab-case), `exit` (the exit code is not 0, 1 or 2, or does not match the verdict), `verdict` (the verdict is not `PASS`, `FAIL` or `UNKNOWN`), `shape` (a `--json` report is not exactly one object with `verdict`, `cause` and `recovery`), `verbose` (a success has no cause stating what was judged, or a failure or `UNKNOWN` lacks a cause or a corrective action).
- **core/F149** [core/I55, core/N36]: A report the judge cannot read, a missing report, a non-object, a stdout that is not a string, or JSON that does not parse, is `{ verdict: "unknown", fact }` and never a pass.
- **core/F150** [core/I54, core/I55]: `kaal-core` exports `./skill-script-contract` with the judge and its types. The module is dependency-free and does not execute the command: running it is the caller's (a capability's Case, or Engineering's check).
