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
2. The same Cases exist as Markdown, Gherkin and structured vectors and load to identical Case lists.
3. A shared harness runs each form against a JavaScript, a Rust and a C# implementation through a command line. The harness holds no judging logic.
4. Each implementation is GREEN on every Case. The records of the three carry the same specification hash and name the implementation.
5. Each implementation has at least 12 seeded defects, each caught by at least one unchanged Case. The same defects are applied to the native Cases; no defect is caught only by the native Cases.
6. The comparison of the three forms records measured values: the first-run RED count of a fresh agent implementing from one form, the time to GREEN, the loader size, and the wall time and process count of a run.
7. The record lists what the pilot did not cover and what a capability needs to be run this way.
`````
