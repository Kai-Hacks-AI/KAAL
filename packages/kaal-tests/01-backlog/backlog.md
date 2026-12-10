# Backlog

Held items. None is a Change until the Owner says so. Each line is one idea harvested from the first kaal-tests attempt (12-04 to 12-10), with the place where it lives today. The reasoning is in [RT1](../20-learnings/retros/RT1-harvest-of-the-first-attempt.md). Nothing is deleted by the harvest; retiring the machinery is a separate step.

## Way of working (candidates for the Skill)

- **W1 Fake the environment, not the behaviour.** Run the real step text (shell, jq, decision logic) with external systems faked. Source: CPO 12-10, Engineering CHG36 TC613 as the worked example.
- **W2 Three scenarios per decision: success, failure, inconclusive.** Inconclusive is its own outcome and never passes. Source: CPO 12-10.
- **W3 Structural Cases do not count as evidence of function.** A Case that shows code is present says nothing about whether it runs. Source: CPO 12-10.
- **W4 Downstream cannot run when a prerequisite is unmet, asserted as a Case.** Not assumed from `needs:`. Source: CTO response 12-10.
- **W5 UNKNOWN is never GREEN.** Missing or incomplete evidence is UNKNOWN; RED is a failed assertion and nothing else. Source: REQ2, REQ3, NFR5, Skill reading rules.
- **W6 Completeness is reported apart from outcomes.** A crash or early exit is a failed execution, not a RED test; an assertion failure seen before it stays RED. Source: REQ3, `kaal-tests/observer@1`.
- **W7 Three kinds of testing.** Current (regression, stays GREEN), target (solution Cases, verify only targets), change (one Case per gap or block, dies with the Change). Source: Kai 12-04, `02-changes/C1`.
- **W8 One context per Case, placed beside its target.** Why, What and Where are different testing; requirement Cases go through the public interface only so they stay stable while the architecture changes. Source: Kai 12-04, REQ13 and its Case standard.
- **W9 A Case verifies targets in its own package only.** Cross-package reach is overreach; the consumer's own Case reads the supplier's report. Source: Kai 12-04 21:46.
- **W10 A Case defines verification and executes nothing else.** It does not run or read another Case; a Runner executes, an Observer reports. Source: CPO model 12-04, `check-test-cases` rules.
- **W11 Supplier readiness is not consumer success; the consumer owns the interface it needs.** Source: [RV1](../20-learnings/reviews/RV1-supplier-readiness-not-consumer-success.md), [RV2](../20-learnings/reviews/RV2-consumer-owns-the-interface.md).
- **W12 Malformed Case metadata must never make a Case vanish silently.** Report an explicit finding. Source: CPO 12-07 on BL1 #4253.
- **W13 A failing CI row is a pointer to the agent with the right Skill.** The one-line failure names the verdict and which Skill applies; the agent then reproduces and fixes it locally using that Skill, never by re-running CI blindly. Goes into the new Skill (step 3). Source: Kai 12-10 11:51.

## Ideas that may become a library or a command later (not decided)

- **L1 Observer report `kaal-tests/observer@1`.** Facts only (`cases`, `execution`, `complete`), no verdict, deterministic, nothing invented. Source: REQ2, REQ3, NFR1, NFR2, NFR4; `skills/kaal-tests/scripts/kaal-tests.mjs`.
- **L2 Ordinary test files.** Any `node:test` file works with no KAAL markup, `.mjs` and erasable `.ts` (Node 24). Source: REQ4, NFR6.
- **L3 Tracing by guid.** A Case declares `verifies: [guid]` in leading frontmatter; the tracer reads it without running the Case and reports unverified targets and dangling links as facts. Source: REQ6 to REQ8, C1 tracer.
- **L4 `check-test-cases` scan.** Rules `runs-another-case`, `reads-case-output`, `stored-reverse-link`, `case-not-beside-target`, `case-without-verifies`, `unresolved-verifies`, `target-without-id-or-guid`, `unverified-target`, `case-id-invalid`. Source: C4 and CHG6.
- **L5 Test model ids.** TP Test Plan, TS Test Suite, TC Test Case, TF Test Fixture, TR Test Run; Case id `TC<n>`. Source: REQ10, REQ16, Owner 12-05.
- **L6 `verify <guid>`, `verify <package-dir>`, `verify --record`.** Exits through the SHARES command contract; run precedence ERROR > FAIL > UNKNOWN > PASS; `observe` alias to be removed before stable. Source: REQ14, REQ15, REQ17, REQ18 (CHG7, CHG8).
- **L7 Run records of an eval.** Per-arm outcomes read from the arm's own report; absent evidence is `evidence: absent`, never a result. Source: REQ12, REQ15, C3 (observing an eval for REVIEWS).
- **L8 Workflow step harness.** Take a workflow step by id and run its real text in a temporary repository with the runner's variables and fakes first on PATH. Engineering owns the harness; HOSTS and PACKAGES own the fakes. Source: CTO response 12-10, item 2. TESTS stays target-agnostic and may offer the observation of such runs only.
- **L9 Composition by piping.** observe | judge | wire, JSON in and out; the consumer composes and interprets, packages only supply output. Source: Kai 12-04 17:40.
- **L10 Skill eval and pin.** An eval of the Skill with and without it (RH0), and a Case that pins the Skill digest (TC37). Source: REQ5, `20-learnings/rehearsals/RH0`.

## Closed as superseded, not delivered (Owner go 10 Dec; CPO recommendation)

Three Changes were planned or done on collectors and never promoted. The Owner closed them: Skill first, machinery returns on demonstrated consumer need. Their work stays recoverable at the recorded commit; the ideas stay here.

- **S1 CHG9, the report names its subject** (PLAN #4117, DO and ACT #4122, collector `kaal/engineering/kaal-tests-chg9` at `2632b81a`). Additive `subject: { revision, artifact }` declared by the consumer, strict forms, never discovered. **Early candidate:** evidence bound to a revision and an artifact digest, so a GREEN report cannot be mistaken for one about another revision (BOOTS release finding F7).
- **S2 CHG10, `run` and the other commands exit through SHARES** (PLAN #4207, DO #4234, ACT #4238, collector `kaal/engineering/kaal-tests-chg10` at `e9356ba5`). Exit codes follow the SHARES command contract: 2 UNKNOWN, 3 ERROR (evaluation 261205-02).
- **S3 CHG11, verify a target folder, concurrently** (PLAN #4334, collector `kaal/engineering/kaal-tests-chg11` at `5abdc6df`). Verify only the folder a station needs, with concurrency instead of scheduling of our own (PACKAGES took about 15 minutes serially).

## Held from before

- **H1 BL1 (#4253):** Antigravity 261207-01 findings. Held, no Change without the Owner's go.
- **H2 Mnemonic.** TESTS = Tracing Enabled Smart Testing System; the proposal to keep it is in RT1.
- **H3 `test/consumer.test.mjs` fails on main (cause found 10 Dec).** Run through `npm test`, the install step succeeds and the installed copy then fails: `Cannot find package '@kaihacksai/kaal-shares' imported from .../node_modules/@kaihacksai/kaal-tests/...`. The bundled dependency declared in `package.json` (`bundleDependencies`, tarball under `vendor/`) is not in the packed tarball, so any command that loads SHARES (`verify`, `help`) fails in a consumer; `run` and `init` do not load it. Run as `node --test` without npm, it fails earlier on an undefined `npm_execpath`, a test harness slip. The bundling of a verified dependency belongs to PACKAGES (Pick and Pack). Not a TESTS fix and not a Case change; it matters before any publication of kaal-tests and while its machinery stays held. Recorded in RT2 as F1 without the cause.
