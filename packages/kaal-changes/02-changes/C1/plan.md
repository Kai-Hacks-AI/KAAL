---
id: C1
guid: fbe08d1e-1495-4e2f-bd21-c04ab1e036e8
---

# PLAN - kaal-changes rc0: declare the Change container

## Why

Where a Change lives, what it is made of, what each element is called and which Cases belong to it should be one declared thing. Today each package places its Change its own way (the specimens #3807, #3808, #3809 differ), so neither an agent nor a Judge can find the plan, its gaps and its prerequisites without reading prose. kaal-changes declares that container. It was split out of the first kaal-plans PLAN ([#3810](https://github.com/Kai-Hacks-AI/KAAL/pull/3810)) on the CPO's hold: what a gap or a prerequisite *states* is planning content and stays with kaal-plans; where it lives and how it is identified is the container.

Neither imports the other. They meet by guids and data: kaal-plans needs the container (its B2), kaal-changes needs the planning content definition (its B2). Each states the other as a need only, naming no owner. TESTS observes the Cases and CONTROLS judges "blocked, ready or done"; neither is imported.

## What is learned, not built for its own sake

rc0 declares the smallest container that lets other capabilities find and link planning content: structure, identity, Case placement. Lifecycle across plan, do, check and act, and continuity of a Change through it, are the container's to declare later, when a real finding asks for it.

| Case | Checks | Finding |
| --- | --- | --- |
| K1 | no Change content outside `02-changes`; no change talk in `10` to `15` | #3808: intent and architecture carried change talk; Change record under `.kaal/` |
| K2 | target Cases in the solution's `test-cases`; change-only Cases in the Change | #3808: `cases/` inside the Change |
| K3 | every element has id and a unique guid | #3809 |

The Cases are RED at this PLAN: the standard does not exist (G1). They run against `KAAL_CHANGES_TARGET`, by default kaal-changes itself.

## The move

Current truth: nothing (kaal-changes does not exist on main). Intended truth: [10-intent](../../10-intent/intent.md), [11-requirements](../../11-requirements/requirements.md) with [test-cases](../../11-requirements/test-cases/), [12-architecture](../../12-architecture/architecture.md), and in DO `13-source/skill` (SKILL.md and `references/change.md`, no scripts). This folder holds only the delta:

- [gaps/](gaps/): G1 no container standard, G2 not shippable, G3 Skill not deployed or evaluated. A gap declares `targets` (guids of REQ, NFR, intent) and no status; it is open while a target Case for them is RED, plus any change Case that verifies it. Target Cases live in the solution and verify only targets; only change Cases verify a gap or block.

## Three kinds of testing

- **Current testing** is regression: the Cases already on main stay GREEN through the Change.
- **Target testing** is the solution Cases for the intended truth (K1 to K3): RED until delivered, then current testing once merged.
- **Change testing** tests the delta and dies with the Change: each gap has its change Case beside it (`gaps/G<n>-*.test.ts`, `verifies: [gap guid]`), RED while a target Case for the gap's targets is RED or a target has no Case. Block Cases are change Cases too.
- [blocks/](blocks/): B1 build to dist, B2 planning content, B3 installer, B4 eval method, each a dumb need (id, guid, need, role) with its change-only Case beside it; the Case verifies the block and is the evidence.

## Delivery order

The minimal container reference (`13-source/skill/references/change.md`, declaring `change-container`) is delivered first, by its own small Change C2 (guid 11809b0b-4af1-4878-a259-1d7ac34ebe09), so that kaal-plans can publish its planning content against it. C1 does not wait for it, and C2 does not complete C1: C1 delivers the full standard and the Skill and stays blocked.

## Status: BLOCKED

The Change waits as a whole on B1 to B4. A block holds no status: it is open while its Case (`verifies: [block guid]`) is RED, and that is derived from the Case's outcome, not written anywhere. No solution and no owner is named.

## Rehearsal

[RH1](../../20-learnings/rehearsals/RH1/evals.json), definition only. The result is the observed difference, including no difference.

## How K1 to K3 read against the specimens today

Dry probe (the checks without the standard-exists step), against #3807, #3808 and kaal-changes itself:

| Package | K1 | K2 | K3 |
| --- | --- | --- | --- |
| kaal-changes (this PLAN) | 0 | 0 | 0 |
| kaal-tests (#3807) | 0 | 0 | 32 elements lack id or guid |
| kaal-packages (#3808) | 0 | 0 | 36 elements lack id or guid |

Findings, not verdicts. K1 and K2 caught nothing in either specimen, so they are unproven (UNKNOWN is not GREEN). Both specimens place intent, requirements and architecture inside the Change, whereas the container here puts them in the solution folders and the Change holds only the delta; K1 does not yet see that, a candidate for DO.

## Amendment 1: shipped layout, build and the last two target Cases

The DO found three things in this PLAN (all read from main 9ee71e4), so the DO waits on this amendment.

- **Skill layout.** BOOTS installs from `node_modules/<package>/skills/<name>/SKILL.md` and copies only that folder. The Skill therefore ships as `skills/kaal-changes/SKILL.md` with `skills/kaal-changes/references/change.md` inside it. REQ5 and K4 now name that path; the DO moves the reference there (K4 is RED until it does). K1 to K3 keep their current path until the DO, so current testing stays GREEN. The authored source stays TypeScript under `11-requirements/test-cases` (Cases) only; the Skill is plain Markdown and is not built.
- **Build.** The package declares `kaalBuild` (TypeScript, `tsconfig.json`, output `dist`) and lists `skills/` and `dist/` in `files`. The Cases import `node:*`, so the build needs `@types/node` as a dev dependency, and PACKAGES must supply it (a need on PACKAGES, stated in the PR, not a block here). The compiled Cases find the package root by walking up to `package.json`, never by a fixed `..` depth, so they run the same from `dist/`.
- **Target Cases.** G2 (NFR1) and G3 (INT1) had no target Case, so they could not close. [K6](../../11-requirements/test-cases/K6.test.ts) verifies NFR1 (no verdict field, no import leaves the package). [K7](../../11-requirements/test-cases/K7.test.ts) verifies INT1 structurally (the Skill is deployable and the package ships it). The eval itself, RH1, is evidence read by an Observer, not by a Case.

K4, K6 and K7 are RED at this amendment. That is the expected RED.

## Amendment 2: a target Case sits beside its target

The CPO held the DO (#3883): the agreed Case standard (#3872) says a Case sits in the same folder as every target it verifies, not in a `test-cases/` folder. REQ3 now says so and K2 has a Case for it. The DO then moves the target Cases to sit beside their targets (K1 to K6 beside the requirements in `11-requirements/`, K7 beside the intent in `10-intent/`), adds the rule to `k2`, and aligns the Skill, the reference and the gap evidence. Case guids and ids do not change, so the evidence is preserved. Change Cases already sit beside their gap or block. K2 is RED at this amendment (the rule is not implemented yet).

## Amendment 3: block and gap Cases read observed results and execute no Case

Kai's ruling, relayed by the coordinator, and the CPO's hold on #3883: no Case executes another Case. The block Cases ran the supplier's own Case and the gap Cases ran the target Cases; both now consume the Observer's report (`kaal-tests/observer@1`, a path in `KAAL_OBSERVER_REPORT`) and read nothing else. Evidence is read as one of three outcomes, never defaulted:

- **GREEN** (the Case passes): the report is complete, and the supplier Case (found by its confirmed guid) or every target Case of the gap is GREEN and its execution succeeded, and every target has a Case.
- **RED** (the Case fails): the report is complete and a supplier or target Case it names is RED.
- **UNKNOWN** (the Case is skipped): there is no report, the report is incomplete, a named Case is UNKNOWN or missing from it, its execution failed or was not run, or the supplier guid is null. UNKNOWN is never RED and never GREEN by default.

A Case cannot print UNKNOWN, so it is skipped, which an Observer reads as UNKNOWN. Supplier Case identities (guids) do not change. The helpers `supplierOutcome` (in `blocks/support.ts`) and `gapOutcome` (in each Change's `gaps/gap-evidence.ts`) return the outcome and the reasons. [B1's Case](blocks/B1-build-to-dist.test.ts) and [G1's Case](gaps/G1-no-container-standard.test.ts) each get a second test with fixture reports for the three outcomes; both are RED until the DO adds the helpers and switches B1 to B4 and G1 to G5 to them.

## Amendment 4: a gap Case verifies its own delta directly

CPO hold on #3883: reading the target Cases' outcomes from the Observer is progress, but a gap Case must independently verify its own current-to-target delta, not aggregate target Case outcomes. Block Cases keep reading the supplier's Observer report (amendment 3); that part does not change.

A change Case for G1, G2 and G3 now reads the package itself and asserts the state its gap's **Target** names, which is what changed from its **Current**. It executes no Case, does not read the target Cases' outcomes, and is independent of them. Where the delta is only shown by running something (G2) or observing something (G3), it reads that independent evidence, produced outside the Case (a consumer's run, a recorded rehearsal), (K1 to K7 verify the targets; the gap Case verifies the delta). Three outcomes stay, never defaulted:

- **GREEN** (the Case passes): every fact the Target names holds, and its independent evidence shows it.
- **RED** (the Case fails): a fact the Target names is read and does not hold.
- **UNKNOWN** (the Case is skipped): evidence the Target needs does not exist yet.

The delta each Case asserts:

- **G1 (sufficient as stated):** `skills/kaal-changes/references/change.md` exists, declares `change-container`, `element-identity` and `case-placement`, and states where change Cases and target Cases live.
- **G2 (the shipped Cases actually run):** a manifest or build declaration alone is not enough. The Case asserts the declaration (`package.json` has `kaalBuild` typescript to `dist`, `files` includes `dist/`) **and** reads independent consumer execution evidence: the Observer report (`kaal-tests/observer@1`, path in `KAAL_CONSUMER_RUN`) of a consumer that installed the packed package and ran its shipped `dist` Cases against its own package. GREEN: the report is complete, every Case the package ships in `dist` (found by its guid) is GREEN and its execution succeeded. RED: a shipped Case is RED or is not among those the consumer ran. UNKNOWN (skipped): no consumer run, an incomplete report, or a shipped Case UNKNOWN or not executed. The consumer's run is the evidence, produced outside this Case: the Case executes nothing.
- **G3 (what RH1 demonstrated):** the Skill exists and ships (`skills/kaal-changes/SKILL.md`, `files` includes `skills/`), and the Case reads RH1's observed rehearsal evidence from its recorded run (`20-learnings/rehearsals/RH1/runs/<YYMMDD-NN>/`), not just that a record exists. GREEN: the run has both arms (with and without the Skill) complete, the Skill was deployed in the consumer, each arm's assertions are graded from the arm's own observed Change (per the GUIDES eval standard, not the raw record), and the observed difference is recorded, including no difference. RED: a graded assertion of the with-Skill arm fails, or a recorded result contradicts its graded assertions. UNKNOWN (skipped): no recorded run, an arm missing or incomplete, or assertions not graded. This does not require the unguided agent to fail.

`gap-evidence.ts` and `gapOutcome` are removed from C1. G1's second test (the three-outcome fixture for the helper) becomes a test of the delta Case's own fixtures (a package missing the declaration is RED, a complete one GREEN; no consumer run or no graded RH1 run is UNKNOWN, a failed shipped Case or failed graded assertion is RED), RED until the DO. G4 and G5 belong to the merged C2 and C3 and are untouched. The block Cases and `blocks/support.ts` are untouched.

Node typings: local shims are not accepted. The package declares only the build, and a pinned `@types/node` is supplied through Pick by PACKAGES (C6, on main).

## Out of scope

What a gap or prerequisite states (kaal-plans); lifecycle and continuity across plan, do, check and act (later, on a finding); publishing to npmjs; rulesets; the Skill and build themselves (DO); a verdict of any kind; migrating other packages' Changes.
