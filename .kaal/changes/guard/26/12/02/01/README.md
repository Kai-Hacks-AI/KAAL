# Guard: adoption, Controls first (PLAN)

Capability: Guard. `guard/C310`, Intent `guard/I13`, Requirements `guard/F50` to `guard/F55`, Architecture `guard/A26` to `guard/A28`, Cases `guard/T2176` to `guard/T2181`, `guard/T2186`, `guard/T2187` and, from the amendment, `guard/F56`, `guard/F57`, `guard/A29`, `guard/A30`, `guard/T2270` to `guard/T2275` (Case ids from Core).
Collector: kaal/guard/adoption, cut from main. Destination: main, behind Controls on npmjs. The DO waits for guard/C228 (walk declarations) on main. Preparing this PLAN does not.

## Request

Kai, 2 Dec: initiate the Guard adoption PLAN, Controls first, with discoverable registration and Wiring. Distinguish mechanism delivered, mechanism adopted and protection activated. Delivery alone does not establish protection. Keep Guard, Controls and Testing clean: Guard runs what is declared where it is declared and reports plain facts, Controls judges, Testing proves. The CPO asked for the same on Architecture C280 (A108).

Today a reader cannot tell, from files, whether Guard is adopted for a control, nor where its Cases run. D7 (Cases run in no lane for five packages) went unseen for that reason. Guard on main keeps nine central check files and no `guard.json`.

## Change

1. **Controls adopts Guard first.** Controls' folders declare what is guarded in a `guard.json` beside their records (the format of guard/C228). Guard reads them. Guard imports no Controls package, and Controls does not import Guard.
2. **A read-only answer, `kaal-guard guards [root]`.** It lists, as plain data: what is delivered (the installed Guard package and its version), every declaration found, for each declaration where it is referenced as found, every folder that holds Cases with no declaration above it, and every file it could not read. It makes no network call and writes nothing.
3. **Registration is discoverable.** A declaration is registered when Guard reads it. A Case folder with no declaration above it is listed under `undeclared`, never skipped.
4. **Wiring is discoverable, as facts.** The root `guard.json` names where the workflow files and the ruleset sources are (`wiring.workflows`, `wiring.rulesets`). For each declaration, Guard lists the workflow file and job whose step runs it (`kaal-guard run --check <name>`) and the ruleset source files that name its check. An empty list means "nothing found", not "not wired". A file Guard could not read goes under `unreadable`.
5. **The three states are kept apart in the record, and Guard decides none of them.** `delivered`, `declarations` and `referencedBy` are separate fields. The record has no `wired`, `adopted`, `activated` or `protected` field, and its text never prints those words as a verdict. Controls judges what the facts mean, including UNKNOWN. Protection is activated only by Release's Wiring and the Owner's ruleset, each with its own go. This PLAN authorises neither.
6. **One answer for every surface.** `--surface agent|hook|ci` changes only how the same record is carried (text, exit status, annotation). Exit 0 when the record is produced, exit 2 when a declaration cannot be read, naming the file.
7. **Autonomy.** The answer is one JSON record with a `version`, sorted by path, stable across runs. Controls reads it as data. Guard imports no Controls or Testing package.

Record, as the PLAN proposes it (the DO may rename keys but not change what each part means):

```json
{ "version": 1,
  "delivered": { "package": "@kaihacksai/kaal-guard", "version": "<installed>" },
  "declarations": [ { "path": "packages/kaal-controls/guard.json", "guards": [ { "action": "...", "check": "..." } ],
                      "referencedBy": { "workflows": [ { "file": ".github/workflows/ci.yml", "job": "controls" } ], "rulesets": [ "<source file>" ] } } ],
  "undeclared": [ "<folder holding Cases with no declaration above it>" ],
  "unreadable": [ "<file>" ] }
```

## Requirement words, for the CPO

- guard/I13: an owner can find, from files alone, which Guard declarations exist, where each is referenced and which Case folders have none, and cannot mistake a delivered mechanism for activated protection.
- guard/F50: Controls can adopt Guard through its own `guard.json`, with no dependency in either direction.
- guard/F51: Guard lists every declaration and every Case folder with no declaration above it, locally.
- guard/F52: Guard lists, for each declaration, the workflow jobs and ruleset sources that reference it, as found, and the files it could not read.
- guard/F53: delivered, registered and referenced are separate fields, and Guard prints no verdict on them.
- guard/F54: the same record on agent, hook and CI.
- guard/F55: Guard imports no Controls or Testing package and no network module for this answer.
- guard/A26: `guards` is one read-only function over the declaration walk of guard/C228.
- guard/A27: wiring facts come from files whose folders the root declaration names, never from GitHub.
- guard/A28: the record is versioned, sorted and plain data that other products read.

## Case-to-lane mapping

All eight Cases run in Engineering's lane (`engineering/guard/acceptance/`), by spawning the package's `bin` against a fixture tree. They are RED until the DO. They use no network.

## Verification

guard/T2176 to guard/T2181, guard/T2186 and guard/T2187 in `engineering/guard/testing.md`, RED in `engineering/guard/acceptance/adoption.red.mjs`, with the Change row in `engineering/guard/change.md`. No existing Case changes.

## Scope

Not in this PLAN: any Wiring, ruleset or registration in a repository, any publication, the Controls library's overview (Controls' own Change), and the git-behind-Hosting move (its own Change).

## Boundary

Nothing is activated by this Change. The DO adds a read-only answer. It never makes a control required.

## Amendment: stations and mechanisms (Kai, handover 8)

Kai: Guard gives end-to-end and cross-station visibility. Guard is wired, Controls are assigned to it declaratively through JSON, Cases give evidence, and Guard answers where a control is applied and where gaps remain. Testing observes, Controls judges, Guard shows. The delivery-chain failures to replay: C249 and C85, each with its DO merged before the PLAN amendment (#3739, #3719 and #3361), and stacked delivery #3731.

Owner and CPO, on #3748: Guard is the common wiring capability, not a judgement capability. Guard wires the same executable, whether it is a Control, a Test or other functionality of any capability, so that it can answer what is wired where and through which mechanism. It does not duplicate Testing, Controls or any other capability: Controls supplies judgement through its own Skill, scripts and library, Testing supplies observation. Agents reach Guard's answer through a Skill, a script and a library function.

Two axes, as Engineering put it. A **station** is a lifecycle station the control's own record declares (Collecting, Hotfixing, Promoting, Wiring, Integrating, Publishing, Operations). A **mechanism** is what Guard finds: `hook`, `ci`, `queue`, `publish` or `cron`. They are independent: the same mechanism serves several stations, so a reference to a mechanism alone never establishes a station. Guard defines neither list. It reads stations from the declaration and derives the mechanism from files.

1. **A declaration names its stations and, for each, the mechanisms it expects.** In `guard.json`: `"stations": { "Integrating": ["ci", "queue"], "Collecting": ["hook"] }`. The subject of a declaration is any executable Guard runs (a control's script, a test command, other functionality), and Guard treats them alike. A declaration without `stations` is registered but is reported with no pairs, never with invented ones.
2. **Mechanisms are derived from files, as found.** `hook`: an installed Git hook that runs `kaal-guard run --hook`. `ci`: a workflow with a `pull_request` or `push` trigger. `queue`: a `merge_group` trigger. `cron`: a `schedule` trigger. `publish`: a `release` or `workflow_dispatch` trigger. A job counts when a step runs the declaration's check. The DO may rename the trigger lists, but not what each mechanism means.
3. **A station is established only by what the reference itself says.** A step or hook that runs the check with `--station <Name>` establishes that station for that reference. A reference without `--station` is listed under `references` with `station: null` and in `stationUnestablished`, and it never satisfies a declared pair: Guard does not credit a station it could not establish, and does not infer one from the trigger, the file name or the declaration. The same `pull_request` workflow can therefore carry one job for Collecting and another for Integrating, and each is credited to its own station.
4. **Two lists keyed on the pair (station, mechanism), and one list of what could not be placed.** `declaredNotFound` holds each declared pair with no reference that establishes it. `foundNotDeclared` holds each reference that establishes a pair no declaration lists, and each reference to a check no declaration names. `stationUnestablished` holds each reference whose station was not established. None says whether a gap matters, whether a control is preventive or detective, or whether it is required: Controls judges those, and the ruleset facts stay in `referencedBy.rulesets`. No verdict word appears (the guard/T2179 rule holds).
5. **Accessible to agents, with one answer.** The same record comes from three surfaces: the command `kaal-guard guards`, the Skill script `skills/kaal-guard/scripts/guards.mjs` run directly, and the function `guards(root)` exported from that script. `SKILL.md` names the command and the question it answers. Guard imports no Controls or Testing code and keeps no judge.
6. **Replays.** The three failures are rebuilt as fixture trees and Guard's record must show the pair or the gap. The control that should have caught each is named by the capability that owns it, not by Guard. The Cases use fixture control ids and stations, not the real control records.

Requirement words, for the CPO:

- guard/F56: Guard reports, for every declaration, its declared (station, mechanism) pairs with the references found, and lists declared pairs with no reference and references with no declared pair, as facts.
- guard/F57: Guard credits a station only when the reference itself establishes it, and lists every other reference as station unestablished; the same mechanism can serve several stations.
- guard/A29: the station is read from the declaring record and from the reference's own `--station`, the mechanism is derived from the hook, workflow and trigger files found, and the lists are keyed on the pair. Guard holds neither list of stations.
- guard/A30: Guard is wiring only: one record, reached through the command, the Skill script and the library function, with no judgement and no duplicate of Testing or Controls.

Cases: guard/T2270 (a declared pair whose reference establishes it is found; one nothing establishes is in `declaredNotFound`), guard/T2271 (C249 and C85: Integrating declared with `ci` and `queue`, a `pull_request` workflow whose step says `--station Integrating` found, so `queue` is in `declaredNotFound`), guard/T2272 (#3731: Collecting declared with `hook`, no hook file found, so the pair is listed; with an installed hook that says `--station Collecting` it is found), guard/T2273 (a workflow that runs an undeclared check, and a declared check found at `cron` when only `ci` is declared, are in `foundNotDeclared`), guard/T2274 (the same `pull_request` workflow carries one job for Collecting and one for Integrating and a third with no `--station`: the first two pairs are found, the third is in `stationUnestablished` and credits nothing, and a declared pair that only the unestablished job could satisfy stays in `declaredNotFound`), guard/T2275 (the command, the Skill script and the library function return the same record, and `SKILL.md` names the command). All six are RED until the DO, run in Engineering's lane against a fixture tree and use no network. No existing Case changes. Nothing is wired or activated.
