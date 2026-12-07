---
id: REQ10
guid: 18f73755-55ab-478f-8b75-33fa5bc6c672
---

The Skill's `evals/` folder carries the definition of an external eval, in agentskills.io form, run by an agent other than the one that builds the package. It has two parts.

**Arms.** The four existing evals (PASS, FAIL, UNKNOWN, ERROR; REQ9) are the task. The definition states three arms: P (Cases only, no agent), A (an agent without the `kaal-shares` Skill) and B (an agent with the Skill). Each arm is scored on SHARES' own targets: does the produced command's output pass `kaal-shares check` and does its exit code match the outcome. The definition says what is compared (conforming results per arm, per outcome) and that the arms run against the exact packed tarball named in the run spec (REQ11), never against the repository.

**Conformance check.** For one subject package at a time, an agent that has the Skill judges whether the package uses SHARES as expected. The definition lists these checks, each with a checkable observation and the outcomes PASS, FAIL or UNKNOWN: (1) every command of the package prints exactly one `kaal-shares/result@1` that passes `kaal-shares check`; (2) the exit code matches the outcome; (3) help comes through SHARES and does not contradict `kaal-shares help`; (4) the package references SHARES and restates neither its vocabulary nor its mappings; (5) the SHARES dependency it bundles is the verified SHARES tarball of the run spec. Commands are discovered only through the subject's `bin` and its help. The result is one finding per subject; a check that cannot be observed (for example the package is not packed, or has no command) is UNKNOWN, never defaulted to PASS or FAIL.

The definition states that findings are a signal, not a gate: it defines no pass threshold and blocks nothing. It touches no other package's folder and needs no new runtime capability or dependency.

**Verified by:** the built Skill's `evals/` (`test-cases/REQ10-external_eval_definition.test.ts`).
