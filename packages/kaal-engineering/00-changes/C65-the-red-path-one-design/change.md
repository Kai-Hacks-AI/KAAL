# C65 change

## The red path in one paragraph

A Case that is red because of a defect or a planned change turns CI red. A `<kind>-red.json` list says that red is allowed for now, and Controls' ratchet judges the run against that list: an unlisted red blocks, a listed Case that turned green blocks (stale), a list that grew blocks. CI is green when it is fulfilled, which means no red outside the allowance. Testing observes, the owner of a kind keeps its list, Change guards the door through which a list grows, Controls judges, Engineering composes the pieces and the lanes, Release wires them in order, and Guard answers an agent where the red path stands. No owner reads another's list or imports another's code.

## The core rule: read the test through the list (Kai, 30 Nov)

"The real trick is to turn red green and green red." CI does not read a Case's own colour. It reads each result through the allowance lists of all four kinds:

| The Case is | and it is | CI reads it as |
| --- | --- | --- |
| RED | on a list | **green**: the red is allowed for now |
| GREEN | on a list | **red** (stale allowance): the list must shrink |
| RED | on no list | **red**: stays red |
| GREEN | on no list | green |
| did not run to its assertion, or the run is incomplete | any | **UNKNOWN**: blocks, never green |

The rule is the same for planned, accepted, known and regression, because the four lists have one format and the judge sees only plain ids. A fix therefore travels with the shrinking of its list: the pull request that turns a listed Case green also removes its entry (an ordinary phase may shrink a list, never grow it). Test Cases are OS-agnostic, so the ids are plain; only Hosting's own Cases may need a platform-qualified id (see the OS section).

**Controls' judge already does exactly this** (`judgeRedRatchet`, controls/C239, over `judgeRun`): observed RED not on the baseline is `new-finding` (FAIL); a baseline id that is not RED is `stale-allowance` (FAIL); a baseline id that was not run is UNKNOWN (`listed-case-absent`); a Case that did not run to its assertion or an incomplete run is UNKNOWN; observed RED on the baseline is allowed (PASS); `next` is the baseline to store, and only a PASS carries it. Nothing is missing in the judge. Two things are missing around it, and both are Engineering's composition: for Hosting's own Cases, if they use platform-qualified ids, the baseline handed to a platform's job must hold only that platform's entries (else every other entry is `listed-case-absent` and the job is UNKNOWN); and the four lists must be read and merged into one baseline (the first slice reads planned only).

## What validates a carried allowance (CPO review, 30 Nov)

An accepted, known or regression entry is validated before it can reach a promotion, at the points where it entered and stayed in the collector, and not at the promotion:

1. **It entered through a judged PLAN.** A new entry (or an entry whose reference changed) is added only in a PLAN or PLAN amendment, and Change's judge (`judgeRedAdded`) answers FAIL (`added-outside-plan`) for any other phase. An entry that came in any other way was blocked when it entered and could not have been carried.
2. **It was read through the list on every pull request into the collector.** Each such pull request's lane run is judged by the ratchet: the entry's Case was observed RED (allowed), or it was GREEN, which is a stale allowance and fails until the entry is removed. So an entry still on the collector's tip is one whose Case was red in the collector's last judged run.
3. **A SYNC carries only what both sides already held**, as the `previous` rule above says; a red on neither side blocks.

The promotion then carries these already-validated allowances. It adds **no test run of its own** and no new origin check, and it does not run the carried Cases again for this purpose. The lane run every pull request gets is unchanged and is not a re-validation of the allowances. What the promotion does add is one rule that is not a re-check: zero planned ids on the head.

**An unvalidated allowance does not become valid by being carried.** Where the judgement above did not run, as in the advisory first slices (nothing yet blocks), an entry has no validation to carry, and promoting it validates nothing. Enforcement of the points above is what makes an entry validated; until each is on and enforced, the claim is limited to what Controls' judge and Change's judge report, advisory.

## Design principle: any runner works, kaal-testing enriches (Kai, 30 Nov)

The red path takes plain observed Case ids from any test runner (node:test or anything else) through one minimal, runner-neutral observation, and `kaal-testing` is an optional enricher on top, never a requirement.

**The minimal input** is what the judge already takes: `{ complete: boolean, observed: [ { id, state } ] }`, `state` one of RED, GREEN, UNKNOWN, with `id` a non-empty unique string. An optional `platform` string qualifies the ids in a run on more than one OS. Nothing else is required: no report schema, no evidence, no registry. The neutral `complete` means only what the runner can guarantee: a plain adapter has no equivalent of Testing's stopped-file or empty-file checks unless it states them itself, so it must not claim a completeness it cannot back (a skipped, todo or unjudgeable test is UNKNOWN, not GREEN). A runner without kaal-testing gets there with a thin adapter (for node:test, the reporter's per-test results, with `complete` set only when the run ended normally and the counts add up; otherwise `complete: false`, so the judge answers UNKNOWN, never green).

**What kaal-testing adds**, on top and never as a precondition: a guarantee of completeness (`execution.complete`), the UNKNOWN state for a Case that did not run to its assertion, and the evidence record. It does not add the platform: the operating system is Hosting's (Kai, 30 Nov). Engineering's `observe(report)` accepts the neutral shape as it is and maps a kaal-testing report into it; it is one adapter among others. A lane may start with a neutral adapter now and move to kaal-testing's report when its runner returns one (testing/C85), without any change in the judge or the lists.

## The four kinds (Kai, 30 Nov)

Every `<kind>-red.json` grows only through a PLAN. Controls knows no kind.

| Kind | Sits | Owner of its control | Reaches main | Note |
| --- | --- | --- | --- | --- |
| planned | in the Change folder (`planned-red.json`) | Change (change/C274) | never; a promotion carries zero planned red | the red a PLAN writes before the DO |
| accepted | next to the control it concerns | the control's owner | yes, grown in a PLAN | a finding or a Case tolerated for now |
| known | next to the defect it concerns (`15-defects`) | Defect (defect/C2) | yes, grown in a PLAN | a filed defect whose Case is red |
| regression | found in a Change, accepted with the strictest bar, then moved to the element it concerns | no owner agreed | only after the move | fought hardest; counts as planned while it is in the Change folder |

## One shared file format (Kai, 30 Nov: "file format is the same across")

All four `<kind>-red.json` files have the same format; the kind is the file's name and place, never a field and never a schema name. One shape: `{ "schema": "<the shared name>", "entries": [ { "id": "<Case id>", "reference": "<what accounts for it>" } ] }`, with a non-empty unique `id` and a non-empty `reference` on every entry. It is the shape Change's planned list already has (`kaal-change/planned-red@1`) and Testing's expected-failures register already has (`kaal-testing/expected-failures@1`, with the key `expected`). There are no per-kind schema names, so Change's provisional `kaal-change/regression-red@1` and its `planned-red@1` are replaced by the shared name, and Defect's known list uses the same.

**Controls owns the shared name (Kai, 30 Nov: the red path is Controls' ratchet strategy).** The name is `kaal-controls/red-list@1`. Controls publishes the format (a reference document of its Skill, beside `red-cases.md`) and the judge, and imports nothing. The name is plain content: a consumer writes a data file in that shape with the name as a string, and no consumer imports it. Engineering's composition reads the files, checks the shape (not the name), and injects plain ids into the judge. Change's `planned-red@1` and the provisional `regression-red@1`, and Defect's known list, move to the shared name in a small follow-up of each owner (change/C272 and C274; defect/C2; the Controls reference by controls/C239 or a narrow amendment) after this PLAN is approved. Until then no list changes its name. (Controls first preferred that Engineering own it, since its judge reads plain ids and knows no schema. Kai decided Controls.)

**No package gains a code dependency on Controls through this.** Controls keeps no import. Change, Defect and the other consumers hold only data files and a string, and import nothing from Controls or Engineering. Engineering reads the files and holds the judge by injection, as Release's `sliceExit` and `hold Act` do; it adds no `kaal-controls` entry to any `package.json`, and the judge reaches the composition as an argument from its caller (Release's wiring). The Cases of T1957 and T1955 use fakes for the judge, so no Case imports Controls either.

## The flow, one answer at each step

1. **Observe.** Testing runs the Cases and reports each as GREEN, RED or UNKNOWN, and whether the run is complete. A parked `.red.mjs` is never run, so it is never observed; no red may be parked (engineering/C63, hosting/C241, release/C230).
2. **Adapt.** Engineering's pure `observe(report)` gives `{ complete, observed }` (engineering/C64).
3. **Allow.** Each owner keeps its list where the table says; Engineering reads the lists that are handed to it and builds `baseline` and `previous` (C64).
4. **Door.** Change's pure judge (`judgeRedAdded`, change/C274) says whether a phase may add to the planned list. It takes the phase as an input.
5. **Judge.** Controls' `judgeRedRatchet` (controls/C239) answers PASS, FAIL or UNKNOWN; the composition returns its answer unchanged.
6. **Wire.** Release places the composition at a station and decides, with the Owner's go, whether the answer blocks or only reports (release/C232 for the first slice).
7. **Answer.** Guard tells an agent where the red path stands at each flow step, from repository files. Guard never judges, holds an allowance or acts.

## Where the phase comes from (agreed with Change, 30 Nov)

Change's judge needs the phase of the pull request and does not derive it. Engineering's composition derives it from the pull request's Git data, by **changed paths**, not by the folder alone (a DO also touches the Change folder):

- **PLAN or PLAN amendment:** every changed path is inside one Change folder and only adds or edits documents and parked `.red.mjs` Cases, with no `.red` to `.test` rename and no library or other package path. An amendment is the same shape on a Change whose PLAN already merged.
- **DO:** library or code paths, or a rename of a Case to `.test.mjs`.
- **ACT:** only a retro under `02-learnings/retros`.
- **SYNC:** a merge commit. **Promotion:** a collector into main. **WIRE and hotfix:** a `wire/**` or `hotfix/**` base.
- A mix, or a Change folder that cannot be told, is UNKNOWN and blocks.

## What `previous` is (engineering/C64, amended here)

`previous` is the base's baseline as Git data. Change's judge returns PASS or findings and names no ids, so in a PLAN or a PLAN amendment the composition computes the added ids itself (the head's list minus the base's) and adds them to `previous` only when `judgeRedAdded` answers PASS for that phase. Growth in Change's judge is a new entry or an entry whose `reference` changed, so the added set is every head entry that does not equal a base entry by id and reference, not only new ids. Elsewhere `previous` is the base's baseline, so growth fails in both judges. SYNC is the union of both sides; promotion is main's baseline plus the collector's accepted, known and regression ids, never planned. This replaces "the ids Change's judge names" in C64.

## Operating systems: Test Cases are OS-agnostic, except Hosting's own (Kai, 30 Nov)

A Test Case is OS-agnostic, so the red lists hold **plain Case ids** and the red path knows no platform for them. This matches the lanes today: the Workspaces lane judges KAAL's semantics on one reference host, so a Case that is not Hosting's runs once and reads once. **Principle (Kai, 30 Nov): every test runs on any OS and implements no OS specifics; where OS behaviour is needed, the test uses Hosting.** So a Case that is red on one OS shows an abstraction issue, and the routing is Hosting's: it is filed as a Hosting abstraction defect and fixed in Hosting. Only when the Case itself carries an OS specific it must not is the Case fixed. Neither is a reason for a per-OS allowance on an ordinary Case; the remedy is to fix the Case or Hosting, and the red is a defect (the known kind) while it lasts.

**Consequence (Kai, 30 Nov): full OS testing runs only once a night.** Pull requests and CI run on the one reference host; the nightly run covers every OS. A nightly red on one OS shows an abstraction issue (Kai: "if we find things it shows abstraction issue"). It is filed as a Hosting abstraction defect: the known kind, next to its defect, owned by Hosting, entered through a PLAN like any other, and fixed in Hosting, not in the Case, and it never authorizes or blocks a promotion by itself, as a green nightly never authorizes one either. Hosting's own OS-specific Cases are the exception and run on every OS more often than nightly, for example on each change that touches Hosting (Kai: "while Hosting itself more often"); only everyone else's OS-agnostic Cases go full-OS once a night. The red path judges the run it is given and does not decide which runs exist: the schedule is Release's (a WIRE, its own Owner go), the OS execution is Hosting's, and this PLAN changes no workflow. This matches the OS trial's reading, "run what a change needs, inspect everything daily".

The one exception is Hosting's own Cases, which run on every supported OS. There, and only there, the operating system is Hosting's (Kai: "OS is Hosting, not Testing"), and if a red must be told per platform, the id is qualified `<case>@<platform>` with Hosting's strings (`linux`, `darwin`, `win32`), each platform job reads its own entries, and the baseline handed to that job holds only them. Hosting proposes two small exports in its own PLAN, `platform()` and `platformsOf(applicability)`, and decides whether it needs per-platform entries at all (C241 has an empty Hosting list, so none exist today). Testing adds no platform; the neutral observation's optional `platform` is Hosting's lane's and nobody else's. The lane's job matrix stays Engineering's and Release's.

## Guard's later role

Guard answers "what do you guard" and "may this be red here" from the lists and records in the repository, with no GitHub call, at each flow step: Developing (hook), Integrating (CI), Promoting (queue), Publishing, Operations. The owner of a control subscribes through `guard.json`. Guard learns no kind and holds no list. This is a later Guard Change after the first slice and is not part of this design's DOs.

## Release's wiring order (Release decides each step; each WIRE has its own Owner go)

1. controls/C239 and change/C274 on main.
2. engineering/C64 DO: the composition and the `previous` rule, with fakes for both judges.
3. release/C232: the advisory slice, five outcomes on a throwaway collector.
4. The Engineering lane hands its report over, advisory (a `flags.json` row at `advisory`, Engineering's).
5. Each further lane hands over once its runner returns a report (Testing, Hosting): Workspaces, Acceptance, Hosting, Guard.
6. release/C228: `hold Act` takes the judge.
7. The Owner's go per station, advisory to on: Collecting, Integrating, Promoting, then Wiring. Wiring's ratchet is preventive, down only (Kai).

## The map of the open PLANs

| PLAN | Fits | Ask |
| --- | --- | --- |
| controls/C239 | the judge, generic, no kind | none |
| change/C274 | the door for planned | none; phase source and growth by id and reference agreed |
| release/C232 | the advisory slice | take `phase`, `previous` and `planned` from the composition; drop its own promotion route rule once the C64 DO lands (Release agreed) |
| release/C230 | ratchets that end at zero; parked Cases run | T85 "stays a parked known unlisted red" cannot stand: a known red must run next to its defect, or the Case is removed with its WIRE; no parked red stays |
| defect/C2 | the known list | the list sits next to the defect (`15-defects`), not in a central accept list in the instance; it grows through a PLAN only |
| hosting/C241 | parked Cases run; empty Hosting list | none for the Cases; Hosting's own Cases may use platform-qualified ids (per OS, above); every other Case is OS-agnostic |
| engineering/C63 | parked Cases of Engineering | none |
| engineering/C64 | lanes and `previous` | amended here on the PLAN rule |

## One new Case

T1958 (F261), RED in this PLAN (`.red.mjs`): `engineering/placement/red-path/RED-PATH.md` exists and holds the four kinds each with where it sits and its growth door, the seven flow steps, the phase source, the per-OS rule and the map of PLANs. RED today: the file does not exist. The DO writes the enduring record from this design and removes nothing from it.

## Not here

Any WIRE, workflow, ruleset, flag row, enforcement switch or retirement; another owner's PLAN; the Owner's go on any station. The masterplan is not edited.

## Decided by the Owner (30 Nov), nothing left open

1. Decided (Kai, 30 Nov): the WIRE question is dropped. A WIRE is not a Change. The source Change carries the red-first Cases as usual, and the WIRE only installs what main already holds. Its proof is the drift strategy (`verify --github`: the installed state matches the filed truth). Between a promotion and its WIRE, drift reports "not yet installed", which is detective and not a CI red, so no red is ever carried by a WIRE and no red-to-green is needed for one.
2. Decided (Kai, 30 Nov): the regression kind is Change's ("arguably more kaal-change"); change/C275 (CTL15) already keeps it in the Change folder until accepted into one named element.

Decided (Kai, 30 Nov): a promotion does not re-check carried ids ("past is past, we fall forward"). What that rests on is stated in "What validates a carried allowance" above.
