# ACT - Engineering CHG78: a lane's UNKNOWN reaches the aggregate as UNKNOWN, not FAIL

This retrospective covers [CHG78](../../../../../../../engineering/.kaal/02-changes/CHG78/plan.md), the common lane mechanism the CPO asked for on the HOSTS lanes DO ([#5270](https://github.com/Kai-Hacks-AI/KAAL/pull/5270)): *"preserve the semantic distinction between UNKNOWN (missing evidence/artifact) and FAIL (demonstrated failure) in the aggregate verdict ... through the common lane mechanism rather than a HOSTS-specific exception."* All of it is CPO approved and merged on the collector `kaal/engineering/lane-outcomes`, cut from main at `8dda017b`:
- PLAN [#5322](https://github.com/Kai-Hacks-AI/KAAL/pull/5322), closed unmerged after the CPO review asked for a refined truth table (its branch took one push, so the revision went to a new branch);
- PLAN [#5326](https://github.com/Kai-Hacks-AI/KAAL/pull/5326) (`4edbe993`), the revised truth table, approved;
- DO [#5328](https://github.com/Kai-Hacks-AI/KAAL/pull/5328) (`7f1bfa44`), changed three times in review before approval.

## What changed

All three files are source under `engineering/13-source/github/`. Nothing under `.github/` changed, so nothing is wired, installed or activated.

- **`scripts/derive-verdict.sh`** reads two explicit forms of a lane argument. A legacy pair `<lane>=<result>` behaves exactly as before. An outcome-aware pair `<lane>=<result>/<OUTCOME>` needs an outcome of exactly `PASS`, `FAIL`, `UNKNOWN` or `ERROR`. The verdict of a binding lane:
  - PASS only for `success` with `PASS`;
  - an established FAIL is kept (`success/FAIL`, `failure/FAIL`, `cancelled/FAIL`);
  - everything else is UNKNOWN: `UNKNOWN` or `ERROR` outcomes, an empty, invalid or differently spelled outcome (absent evidence), `failure/PASS` (contradictory), `cancelled` without a FAIL outcome, and any lane that was skipped or did not report.
  - Across lanes, FAIL beats UNKNOWN beats PASS, and only binding lanes decide. A lane given twice, or with an empty name, is a malformed call: exit 3 (ERROR), so an earlier established FAIL is never overwritten.
- **`scripts/judge-workflows.sh`**, item 11: a lane job that exports an `outcome` output must be passed to the helper as its own `needs.<id>.result` and `needs.<id>.outputs.outcome`. The judge reads a block `outputs:` at any consistent indentation, a quoted `outputs` or `outcome` key and an inline mapping. A declaration it cannot read (an alias, an expression, an inconsistent block, a tab) is **UNKNOWN** for item 11, never "exports nothing".
- **`workflows/standard.md`**, item 11, states the rule.

## Test results

Linux, Node 24.24.0.

- **The Change Cases are GREEN, 14 of 14.** TC787 (the helper, 5 tests) and TC788 (the judge, 9 tests). On the collector before the DO (`4edbe993`) the nine tests of the first draft were 5 RED and 4 green by design (they pin behaviour that must not change); the Cases added in review were each shown RED against the previous helper or judge.
- **The review findings were shown RED, then GREEN,** one round each: duplicate and empty lane arguments (TC787, one test), inline outputs and unreadable declarations (TC788, two tests), then a quoted `outputs` key and block indentation of seven or eight spaces (TC788, two tests). Each new test failed against the version it corrected.
- **The regression is unchanged.** The 30 Case files that read the judge or the helper hold 210 tests: 209 pass and 1 fails, and none is skipped or cancelled. The one failure is D1 (`engineering/.kaal/15-defects/D1-live-workflows-violate-the-standard`), RED on purpose and on main alike. This includes the standing TC724 (`judge.case.test.ts`, 54 tests), TC728 (`derive-verdict.case.test.ts`, 6) and `judge-row.case.test.ts` (25), and TC725 (`live.case.test.ts`) is green on the collector.
- **Regression detection is shown, not assumed.** Every new Case was proven RED against the behaviour it replaces.

## Liked

- **One mechanism, no exception.** The distinction lives in the helper every capability already calls, with the judge asking that the outcome is passed, so HOSTS (#5270) and every later capability get it by adopting lanes, not by a rule of their own.
- **The CPO's two forms.** Naming the legacy pair and the outcome-aware pair kept every existing aggregate valid and made "absent evidence is UNKNOWN" a property of the new form only.
- **Unreadable is UNKNOWN, also in the judge.** The same rule the helper applies to a lane (item 5) is applied to the judge's own reading of a workflow.

## Learned

- **A fallback is a verdict.** The first judge test (`outputs:` at four spaces, `outcome:` at six) silently read anything else as "exports nothing", which is the PASS-by-default the standard forbids. Three review rounds each found one more declaration form that fell through; the fix that held is a reader that returns *unknown* for what it cannot read.
- **Duplicate arguments are evidence.** Assigning a lane's result into an associative array let a later pair overwrite an established FAIL. Refusing a duplicate is cheaper than ordering rules.
- **A revision needs a new branch.** A `plan/*` branch accepts one push, then locks. The first PLAN took its one push; the CPO's refinement therefore became #5326 and #5322 was closed with a pointer.

## Lacked

- **The judge reads supported workflow shapes only.** It is a line reader, not a YAML parser. Anything beyond the shapes above (a deeper alias, anchors inside a block) is reported UNKNOWN, not interpreted.
- **No capability uses the outcome yet.** Nothing exports `outputs.outcome` in `.github/workflows/`, and `derive-verdict.sh` is not installed under `.github/scripts/`; both need the later HOSTS adoption and a WIRE.
- **HOSTS #5270 is unchanged.** It still passes results only and needs its own PLAN amendment (TC771 and TC772 are named in the CHG75 PLAN) so its lanes export and pass the outcome.

## Longed For

- **The promotion of CHG78, reviewed separately,** with a SYNC first if the collector is behind main.
- **Then the CHG75 PLAN amendment for HOSTS lanes,** and the lane variables only on the Owner's own go.
- **A WIRE of the helper and judge to `.github/scripts/`** for the Owner's separate authorization, when a capability's workflow first uses the outcome.

## Closed

The Change step is closed on its collector `kaal/engineering/lane-outcomes`. Nothing is claimed about `main` before the promotion. It makes no WIRE, activation, variable, ruleset, authorization, tag, staging or publication. The HOSTS rc.2 publication HOLD and GUIDES CHG30 BLK1 are unchanged.
