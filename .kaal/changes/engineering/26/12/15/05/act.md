# ACT - Engineering CHG69: the Engineering workflow is a tree of three roots, plan, change and observe

This retrospective covers [CHG69](../../../../../../../engineering/.kaal/02-changes/CHG69/plan.md): PLAN [#5218](https://github.com/Kai-Hacks-AI/KAAL/pull/5218) (CPO approved) and DO [#5219](https://github.com/Kai-Hacks-AI/KAAL/pull/5219) (CPO approved, source only), both merged on the collector `kaal/engineering/engineering-tree`.

## Test results

- TC752 to TC756 (Change Cases) are GREEN on the DO (RED before, for the reasons the PLAN states: the flat shape). TC756 was narrowed in the DO: a caller of a reusable workflow is shown by GitHub as `<caller> / <called>`, so a caller may share the name of its called job; every other job name is unique across the wired and the source workflows.
- The affected scope (CHG69, the workflows folder, CHG66, CHG39 and CHG67 Cases) ran 188 tests: 181 GREEN, 7 RED. All seven are red on `main` too and are not caused by this Change: TC725 (the live workflows follow every item, declared debt), CHG39 GAP3 (replacement protection, declared), and five Cases of CHG66 GAP1 and GAP2 whose fixtures predate the extended judge shape. CHG26 GAP1 and CHG46 GAP2 (test 10) are red on `main` as well. The CPO asked that these be recorded in CHG70.
- Updated by the DO, named by the PLAN, nothing weakened: TC734 and TC743 (standing), CHG39 GAP2 and GAP4, CHG66 GAP1 to GAP5, CHG67 GAP4. The observe rows now run unconditionally, and the Cases say so.
- The live rulesets were read: no active ruleset requires an Engineering row, so the renamed rows move no required check.

## Liked

- The tree reads as the three questions Kai named, and the placeholder `open engineering plans` is explicit that it waits for PLANS and is no verification evidence (the CPO's condition).
- Keeping `impact.sh` and `render-judgement.sh` untouched avoided a second drift finding; the workflow renames the decision rows in jq and corrects the summary title itself.

## Learned

- A job cannot decide its own skip, so `change engineering` always runs and its rows skip by `if:` on its outputs, each with a reason in the decision.
- Moving a row changes the step order the older Cases read (they take the first `run:` of the row); the judge step stays first.
- Several old Change Cases are already red on `main`; they hide new failures unless the scope is compared with `main` before and after.

## Lacked

- The WIRE: until `kaal-engineering.yml` is wired, the wired copy differs from its source and the workflow judge reports drift for it. The summary title correction in the row can go when `render-judgement.sh` takes the title from the row (a later WIRE of the script).
- The defects model (CHG70) and the observe rows for rulesets and installation (CHG71).

## Longed For

Promotion by Promoting, then ONE WIRE of `kaal-engineering.yml` with the Owner's own go; the check names change (no ruleset requires them).

## Closed

The Change step is closed on its collector `kaal/engineering/engineering-tree`. Nothing is claimed about `main` before the promotion. No WIRE and no ruleset write is made by it.
