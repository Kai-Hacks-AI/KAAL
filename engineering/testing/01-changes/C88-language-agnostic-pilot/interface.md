# C88 interface

Drafts of the files the DO places under `engineering/testing/`. Each draft matches its placed file after the DO.

## Draft of I56.md

`````
---
id: testing/I56
title: A capability is specified once and judged in every language
---
# testing/I56 A capability is specified once and judged in every language

Contract: the behaviour of a capability is stated once, in a form that names no implementation language, with a stable id for each Case and the Requirement it checks. Independent implementations in other languages are judged by the same Cases, run unchanged by a harness that does not implement the behaviour under test. Language-specific code and tests stay language-specific. No format and no framework is mandatory.
`````

## Draft of F187.md

`````
---
id: testing/F187
title: the pilot of a language-neutral specification
kind: functional
serves: [testing/I56]
---
# testing/F187 the pilot of a language-neutral specification

1. The neutral specification has 10 to 12 Cases with unique plain ids; each names the Requirement item it checks and the native Case it mirrors. It covers modes, the ratchet comparison, a stateful sequence and the ratchet history.
2. One authoritative specification is written by hand, in Markdown. The Gherkin and structured-vector forms are generated from it deterministically and checked in; regenerating gives byte-identical files; the three load to identical Case lists.
3. A shared harness runs each form against a JavaScript, a Rust and a C# implementation through a command line. The harness holds no judging logic.
4. Every implementation is run on every Case and the result is recorded as it is, first run and final run, with the difference listed. A RED, UNKNOWN or uncovered Case is a recorded result. The records carry the same specification hash and name the implementation. The pilot is complete when the runs are executed and recorded, not when every implementation is GREEN.
5. Each implementation has at least 12 seeded defects. For each, the record names the unchanged Cases that caught it or says none did. The same defects are applied to the native Cases, and defects that only one side catches, or neither catches, are listed as coverage gaps.
6. The comparison of the three forms records measured values: the first-run RED count of a fresh agent implementing from one form, the time to GREEN, the loader size, and the wall time and process count of a run.
7. The record lists what the pilot did not cover and what a capability needs to be run this way. The pilot is an experiment: a negative or mixed result is valid and is reported as measured.
`````
