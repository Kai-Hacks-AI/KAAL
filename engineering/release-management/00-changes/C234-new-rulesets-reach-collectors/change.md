# release/C234: the new integrating and collecting rulesets reach collectors (ruleset step S1, decision D1)

## Reason
Read from the live repository on 30 Nov (rules API per branch name): the pattern `refs/heads/kaal/**` matches `kaal/x` but not `kaal/<capability>/<name>`. Every real collector has three segments, so `20 - integrating` and `23 - collecting` have never applied to a collector; only the legacy `old integration` ruleset (which lists `kaal/**/*` as well) gates them. Nothing legacy can be retired before the new ones reach collectors. Kai agreed (30 Nov, "Agree") and said the steps go one at a time, each verified before the next, and that 2 December is about content, not the date. This is the source Change of step S1 of `/mnt/project-files/release/ruleset-migration-decisions.md`. PLAN only: no DO until the CPO approves it, and the live import is Kai's own go after the DO is on main.

## The contract
- The ruleset sources `05-src/wiring/rulesets/integrating.json` and `collecting.json` include `refs/heads/kaal/**/*` beside `refs/heads/kaal/**` (integrating keeps `hotfix/**` and `wire/**` unchanged; `hotfix`, `wire` and the rest are not touched).
- The stage declaration `05-src/stages/stages.json` says the same: Integrating `targets` gains `kaal/**/*`; the Collecting part gains `targets: ["kaal/**", "kaal/**/*"]` beside its `target` (kept so nothing reading `target` changes).
- `05-src/stages/judge.mjs` reads a part's patterns as `p.targets ?? [p.target]`, so `verify Stages` judges the source against the declaration, both ways, as today.
- `controls.md` names both patterns in the rows of 20 and 23, and says why: `**` as the last segment matches one segment only.
- The patterns follow GitHub's matching as observed on 30 Nov: a trailing `**` is one segment, `**/` is any depth, and `kaal/**/*` matches `kaal/x` too. Nothing else about the rules of 20 and 23 changes here: no check, no approval, no strict, no thread rule. Those are the next steps, one each (S2 and later).

## Carried Cases that change (named here, not found in the DO)
Each pins the exact patterns and changes by the one pattern, nothing else:
- release/T480 (C35): line 13, `Integrating.targets` becomes `["kaal/**", "kaal/**/*", "hotfix/**", "wire/**"]`. Line 15 (`parts.map(x => x.target)`) is unchanged because each part keeps its `target`.
- release/T481 (C35): line 17, `Integrating` includes `["refs/heads/kaal/**", "refs/heads/kaal/**/*", "refs/heads/hotfix/**", "refs/heads/wire/**"]`; line 18, `Collecting` includes `["refs/heads/kaal/**", "refs/heads/kaal/**/*"]`.
- release/T862 (C66): line 15, the integrating include list gains `refs/heads/kaal/**/*`. Found when the DO was run, so amended here: line 13 compares `integrating.json` with the draft in C66's `interface.md` and now differs by the pattern, so it compares them except for the name and `conditions.ref_name.include` (which line 15 pins exactly). The draft document is not edited.
- release/T1795 (C201): its `sample` function knows only `refs/heads/<name>/**` and fails on an unknown pattern. It learns `refs/heads/<name>/**/*` and answers `<name>/example/x`, a three-segment branch, so the Case now also proves that the pattern's station is found for a real collector name (`stationOf` gives Collecting). Nothing else in it changes.
We widen what the patterns reach, we do not weaken what the Cases check.

## Equivalent protection
Nothing is removed. Two live rulesets (20 and 23) begin to apply to collectors, in addition to `old integration`: a collector PR then also needs `verify Stages (Integrating)`, `verify Stages (Developing)`, `verify Stages (Collecting)` and one approving review, all of which already run green on collectors (the checks exist on every collector PR today; they are not required on them yet). The import therefore needs no change to a PR. Two rulesets then ask for one approval each; GitHub counts a review once, so it is one approval.

## Order
PLAN, DO, ACT into the collector `kaal/release/collector-ruleset-patterns`, promotion at the CPO's timing. Then Kai imports the two changed ruleset sources into the live rulesets (no workflow, nothing wirable), alone, after the check 2 WIRE is verified. Verified by the rules API: a real collector name (for example `kaal/release/collector-ruleset-patterns`) lists `old integration`, `20 - integrating` and `23 - collecting`, and `hotfix/x`, `wire/x` and `main` are unchanged. The result is recorded in the Change's ACT.

## Cases (executable drafts, RED today)
- T1935: with GitHub's matching (taken from the 30 Nov observations: `kaal/**` matches `kaal/x` and not `kaal/release/a`; `kaal/**/*` matches both; `hotfix/**` does not match `hotfix/a/b`), every real collector name (`kaal/release/check-5-source-retirement`, `kaal/controls/ratchet-red`, `kaal/x`) is matched by the include list of both `integrating.json` and `collecting.json`, and neither matches `hotfix/x`, `wire/x`, `main` or `claude/x`. Red: a collector name with three segments is not matched.
- T1936: `stages.json` and the sources agree: `judge(GOOD())` passes, and a source holding only `kaal/**` fails with the finding that its refs are not the declared ones. Red: the declaration lacks the pattern.
- T1937: the Change changes only the two ruleset sources, `stages.json`, `judge.mjs`, `controls.md` and the named Cases (T480, T481, T862, T1795): no ruleset source of 21, 22, 30 or 40, no rule of 20 or 23, and no old ruleset file. Red: the declaration and sources are untouched (this Case reads the sources for exactly the two rules and the unchanged lists of the other rulesets).

## DO
The two JSON edits, `stages.json`, the one line of `judge.mjs`, the `controls.md` rows, the three Case edits, the rename of T1935 to T1937 to `.test.mjs` unchanged. Run the Cases of 05-src/stages, wiring/rulesets, C35, C66 and C168 before and after.

## Not in this Change
No live import, no ruleset edit, no check or rule added to 20 or 23 (S2 and later). No change to `old integration` or any legacy ruleset. No WIRE.

## Amendment 2 (found when the DO took `main` after release/C247 landed)
The DO takes `main` after release/C247 (the base judge reads `targets`) and runs every Case file again: release/T1982 (C247) fails on this tree, and on this tree only. Its third part builds a declaration with two Collecting patterns over the source it reads from the real files and expects "the refs are" to be reported because the source holds only `kaal/**`. After this Change the real source holds both patterns, so the part passes and the assertion fails. The Case assumed a fact of the files that this Change moves; its subject (the judge reports a source with fewer patterns than declared) is unchanged.

Carried Case changed, named here and not found in the DO: **release/T1982 (C247), the third part** only. It sets the Collecting ruleset source's include list to the single `refs/heads/<target>` itself, so it no longer depends on the real files, and keeps its assertion (`fail`, finding "Collecting: the refs are"). The first two parts and every other assertion stay. We widen what the Case controls, we do not weaken what it checks.
