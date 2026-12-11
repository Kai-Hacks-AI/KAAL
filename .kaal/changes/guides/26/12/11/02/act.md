# ACT - GUIDES CHG17, every eval climbs BASS (Bare, Agents, Skill, Script)

This retrospective closes CHG17 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4824](https://github.com/Kai-Hacks-AI/KAAL/pull/4824), its four amendments (#4831, #4840, #4850, #4854) and the DO [#4845](https://github.com/Kai-Hacks-AI/KAAL/pull/4845), on the eval-escalation collector. It closes the standard and the definition, not the eval. Nothing is run, wired or published, and no evaluator is chosen.

## Liked

The two gates now exist where Kai asked for them. `kaal-guides verify eval <folder> --definition` judges a definition alone (BASS arms, `kaal.binaries`, `TASK_ROUTE`, piloted tasks) and is PASS or FAIL, so it can stand as a check before an eval. `kaal-guides verify eval <folder>` judges the latest run, which must hold a snapshot of the definition it ran under and be bound to the artifact's digest, so it can stand as the gate before publishing. `SKILL.md` stands on its own, names no command and ends only by pointing at `scripts/`; `scripts/AGENTS.md` and each command's own `help` carry the rest. RH1 is four arms with three outcome tasks that name no command, and its pilot (reference solutions 3 of 3; a tampered installation, a replaced check and a false report never score full) passed on a rebuilt artifact.

## Learned

1. **A review finding is not an order by itself** (Kai). Each of the Codex findings got a Test Case that proved it (RED first, by a narrow PLAN amendment), an owner (GUIDES) and a decision (now). It took two amendments, because the first fix only skipped `runs/` after listing it, and the CPO's re-review asked for no enumeration at all. The record is in the DO.
2. **A privileged user hides a permission defect.** The proof that `--definition` does not enumerate `runs/` needs an unprivileged user, so the TC70 scenario is skipped for root, never passed, and CI is unprivileged. It was shown RED then green locally as `nobody`.
3. **A shared fixture can undo a Case.** The eval fixture follows each run's snapshot to the folder's `evals.json`, so a Case whose definition equals the fixture's default had its missing snapshot silently restored (the first TC66 scenario passed for the wrong reason). The Case now uses a definition that differs from the default.
4. **Every amendment found something**: REQ5 and TC17 (SKILL.md may not name the commands), REQ6 and TC19 (`scripts/AGENTS.md` is allowed), the six CHG9 change Test Cases (retired, their checks carried into TC43 one for one), and the three review findings. The PLAN did not see these until the code did.
5. The rebuild race flake (the first run after `dist` is rebuilt can fail once; seen again in REQ4 "containment is real", which passes alone) is recorded, not established.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| Guidance changes what an agent does with the package | unproven | a four-arm run by the evaluator the Owner chooses, in an eval PR on `eval/guides`, with the work folders kept |
| RH1's digests pin the rc.0 artifact | not yet | RH1 is pinned to a pilot artifact built from this DO; it must be re-pinned to the rc.0 artifact in the evaluator's PR |
| `verify eval --definition` can be a check in the GitHub UI | not wired | an Engineering WIRE with its own go |
| TC63 (CHG16 GAP1, "only RUN_MISSING") | red on main today | main holds run 261210-01 so `verify eval RH1` there is PASS; once this collector is synced it reads UNKNOWN `RUN_DEFINITION_CHANGED`. TC63 retires in the SYNC, by a PLAN amendment first |

## Longed For

The SYNC of this collector with main (with TC63 retired), the promotion with the Owner's approval, then the Owner's choice of evaluator and go for a four-arm RH1 run with harder tasks and the work folders kept; the rc.0 release record (CHG15) and publication stay with the Owner.
