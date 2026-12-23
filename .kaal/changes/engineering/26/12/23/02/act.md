# ACT - Engineering CHG77: stage-publishing supplies the evidence Ship's release-tag gate reads

This retrospective covers [CHG77](../../../../../../../engineering/.kaal/02-changes/CHG77/plan.md), the Engineering follow-on to PACKAGES CHG39 (Ship delivers only when the release tag stands for the authorized artifact and is protected, REQ34; promoted in [#5319](https://github.com/Kai-Hacks-AI/KAAL/pull/5319) at `8dda017b`). It is step 1 of the sequence Kai agreed on 22 Dec. All of it is CPO approved and merged on the collector `kaal/engineering/ship-gate-evidence`, cut from main at `8dda017b`:
- PLAN [#5320](https://github.com/Kai-Hacks-AI/KAAL/pull/5320), closed unmerged after the CPO's two clarifications (its branch took one push);
- PLAN [#5321](https://github.com/Kai-Hacks-AI/KAAL/pull/5321) (`a658a2be`), approved, with one more demonstration required of the DO;
- amendment 1 [#5325](https://github.com/Kai-Hacks-AI/KAAL/pull/5325) (`1b4ef0a9`), TC789, a genuinely shallow checkout;
- DO [#5327](https://github.com/Kai-Hacks-AI/KAAL/pull/5327) (`71ae4f59`), corrected once before approval;
- amendment 2 [#5329](https://github.com/Kai-Hacks-AI/KAAL/pull/5329) (`a5bf10ac`), naming three standing Cases the DO had cut;
- corrective Cases-only DO [#5330](https://github.com/Kai-Hacks-AI/KAAL/pull/5330), approved after a TC604 mutation was shown.

## What changed

Only the source `engineering/13-source/github/workflows/kaal-publishing.yml` changed, plus Cases. The installed `.github/workflows/kaal-publishing.yml` is untouched, so nothing is wired and staging stays fail-closed.

- **One read, one observation.** The `tag-protection` block (in prepare) reads the rulesets once and writes `tag-protection.json`: `{outcome, repository, rulesetId, target, enforcement, covers, rules, bypassActors}` with a `reason` on FAIL and UNKNOWN. PASS needs **one** active tag ruleset that satisfies both protection predicates (the configured pattern with no exclusions, and the tag covered with the three immutability rules and no bypass actor). It also needs complete, correctly typed evidence: a numeric id, string target and enforcement, lists for bypass actors, rules, `include` and `exclude`, and a string type on every rule. Missing or mistyped evidence is UNKNOWN, never read as empty. The second `gh api` ruleset read is retired.
- **`protection.json` is derived** from that observation (`verified` only on PASS), by the `protection-json` block, with `policy.json`; the observation travels in the handoff.
- **The stage job binds its inputs.** It gets `PACKAGE` and `fetch-depth: 0`, and a `stage-inputs` block checks, before Ship is called, that the observation exists and is readable (else UNKNOWN), that the package folder and the Pack receipt name a readable package (else UNKNOWN), that the checkout is a git work tree and not shallow (else UNKNOWN), then that the observation names the repository of record and that the folder is the package Pack made (a demonstrated contradiction, FAIL). Ship is called with `--repository`, `--remote` and `--tag-protection`.
- **Three standing Cases were restated** (amendment 2): TC49 (CHG28 GAP1) now judges the same discriminations on the one-read block, with two more the list-and-read split allows; TC604 (CHG32 GAP1) and TC764 (CHG71 GAP2) run the stage region with `stage-inputs` replaced by the arguments it builds. No assertion was changed.

## Test results

Linux, Node 24.24.0.

- **The Change Cases are GREEN, 13 of 13.** TC783 (3 tests), TC784 (3), TC785 (3), TC786 (3) and TC789 (1): all RED on the collector before the DO. TC786 runs the real handoff end to end through PACKAGES' own `ship` with only npm doubled. TC789 is a real `git clone --depth 1`: the block refuses with UNKNOWN, and PACKAGES' own `ship` on that checkout answers UNKNOWN with npm never asked.
- **The review findings were shown RED, then GREEN.** Missing or mistyped exclusion list and other fields (TC784, nine more inputs, exact UNKNOWN), and unreadable inputs in `stage-inputs` (TC786, eleven inputs, exact outcome named on stderr). Restoring `// []` turns TC784 red, and removing the observation-shape check turns TC786 red.
- **The first regression report was wrong, and is corrected here.** On #5327 I reported the standing publishing Cases as 226 of 227; that run was cut off at twenty files. The complete run of the **49 Case files** that read the publishing workflow, its scripts, PACKAGES or `publishing.json` showed the DO made four tests in three standing Cases fail (TC49: 1, TC604: 2, TC764: 1). The CPO called it a process failure, not a waiver. After the corrective DO the same 49 files, run to completion against the baseline at `1b4ef0a9`:

  | | tests | pass | fail | skipped | cancelled |
  |---|---|---|---|---|---|
  | baseline (collector before the DO; includes the 13 new tests, red by design) | 350 | 334 | 15 | 1 | 0 |
  | after the corrective DO | 350 | 347 | 2 | 1 | 0 |

  The two failures are the same on both: CHG46 GAP2 (old script copies that are gone) and CHG51 GAP1 (the kaal-tests bin is a build output that an unbuilt checkout lacks). The one skip is CHG1 GAP2, by design (no rulesets export was passed). Nothing was cancelled or left unexecuted.
- **Mutations.** TC49 is red when the exclusion, the deletion rule, the bypass-actor check or the in-ruleset recheck is removed. TC604 is red when npm's recorded output or the run id is dropped from `stage.json`. TC764 is red when a Ship failure is ignored. Two mutations, a missing outcome read as PASS and `stage.json` written without a receipt, are caught by none of these Cases (the second is an equivalent mutant), and are not claimed.
- **Engineering's standard row is red, and recorded.** `observe engineering standard` (TC725, `live.case.test.ts`) reports exactly one finding, `FAIL kaal-publishing.yml workflow-drift`: the source now differs from the installed workflow. It was green on the collector before the DO, is red on the collector and on every PR into it since, and clears only with the WIRE. The `verify engineering change` row is skipped by its own `if:` condition.

## Liked

- **The base policy kept whole.** Requiring one ruleset to satisfy both predicates (the CPO's explicit strengthening) closed the case where one ruleset covers the pattern and another protects the tag.
- **A genuinely shallow checkout.** A real `git clone --depth 1` shows that missing ancestry is UNKNOWN from the checkout and from Ship, without invoking npm.
- **Missing evidence apart from contradiction.** Both the observation and the stage inputs name which of the two they found, and the Cases assert the exact outcome, not only a nonzero exit.

## Learned

- **Never cut a regression run short.** `grep ... | head -20` hid four failing tests in three Cases, and the report built on it was approved. Run every file the change can reach, to completion, against a named baseline, and say what failed, what skipped and what did not run.
- **Retiring a block breaks Cases that cut it.** Three older Cases read the retired `protection-begin` block or the whole stage region. Before a DO removes a marker, grep the Cases for it.
- **A `// []` is an answer.** A default for a missing list turned absent evidence into an empty fact. The completeness check has to come first.
- **A listing and a reading can disagree,** so a ruleset listed as active and read as disabled is its own Case, not a duplicate of the first.

## Lacked

- **The installed workflow is the old one.** `.github/workflows/kaal-publishing.yml` still lacks all of it, so TC725 reports drift and staging stays fail-closed UNKNOWN until the WIRE. The WIRE needs Kai's own go and is not raised.
- **TC604 does not catch every receipt mutation,** as listed above.
- **Two baseline failures and one skip remain** (CHG46 GAP2, CHG51 GAP1, CHG1 GAP2); they are not part of this Change.
- **No live evidence.** Nothing was staged, tagged or published; the controlled provenance demonstration is a separate Change.

## Longed For

- **The promotion of CHG77, reviewed separately,** with a SYNC first if the collector is behind main. Main carries the TC725 drift from the promotion until the WIRE.
- **A WIRE proposed right after the promotion** for the Owner's separate authorization: `engineering/13-source/github/workflows/kaal-publishing.yml` copied byte for byte to `.github/workflows/kaal-publishing.yml`, which removes the drift.
- **Then the next step in the agreed order:** the controlled provenance demonstration (offline, separately authorized), then HOSTS rc.2 readiness (on HOLD).

## Closed

The Change step is closed on its collector `kaal/engineering/ship-gate-evidence`. Nothing is claimed about `main` before the promotion. It makes no WIRE, live run, authorization, tag, pin, candidate, evaluation, staging or publication. The HOSTS rc.2 publication HOLD and GUIDES CHG30 BLK1 are unchanged.
