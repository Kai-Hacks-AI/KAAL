---
id: CHG68
guid: 5ff3239a-ee42-44a0-ac02-3563a604d7b2
---

# PLAN - replace the legacy rulesets by a new set that protects at least as well, without a gap

## Why

Kai (2026-12-15): the old rulesets need to go, and the new ones are meant to protect us; if the new set does not demonstrably protect, removing the old is too dangerous. The new set need not be the same rules: it must be equal or better in **protection**, not in friction ("hard is not always right"). The legacy names are cosmetic; the protection is not. Direction of the Owner: product intent is to replace the legacy governance without weakening it, and to optimise afterwards: parity first, trimming a separate Change. This is kept apart from CHG39 (the CodeQL workflows and names) and from CHG66 (visibility).

Read live on 2026-12-15: main is protected only by `old promotion` (24951062, merge queue, `route`, `prepare hosts`, two CodeQL contexts, `code_scanning`, one approval with code owner and resolved threads, no deletion or force-push, no bypass); `40 - promoting` (27596975) is disabled with no rule. The collectors `kaal/**` are protected by `old integration` (24952357: the same three checks, `code_scanning`, one approval with resolved threads, no force-push) and by `10 - integrating` (27567865: one approval on `kaal/**`, `hotfix/**` and `wire/**`). `30 - wiring`, `31 - wiring names` and `50 - publishing` are unrelated and stay. The exports of the four rulesets this Change touches or compares are in `states/`.

## From

1. Main and the collectors are protected by two rulesets named `old …`, one of them an overlap of another; the ruleset named for promotion is disabled and empty.
2. Nobody can show by a tool which rule on a branch comes from which ruleset, and the new CodeQL contexts are assumed equivalent to the old ones.
3. The order of a cut-over that never leaves a gap is not declared.

## To

1. **A new set, declared in full (GAP1).** **one decade per stage, rising with the flow and with criticality, publishing highest (Kai, 12-15); `x1` is the names rule of that stage; `10` is reserved for developing, if it ever gets a ruleset (work branches have none today).** `00 - planning` (`plan/<name>`) with `01 - plan names`; `20 - collecting` (`kaal/<capability>/<name>`, with the two patterns of the old integration ruleset so that any depth stays protected) with `21 - collector names`; `30 - wiring` with `31 - wiring names`; `40 - hotfixing` (`hotfix/<name>`) with `41 - hotfix names`; `50 - promoting` (main, the disabled empty `40 - promoting` renamed and given its rules); `60 - publishing` (tags, the existing `50 - publishing` renamed). There is no separate integrating decade: the approval rule of today's `10 - integrating` moves into each family's own ruleset, which is then retired. Parity first: the same rules and review demands (code owner review stays), required checks `route` and `prepare hosts` on main and `prepare hosts` on the collectors, the CodeQL requirement kept on both with the new names of CHG39 (`check code (Actions) / analyze`, `check code (JS/TS) / analyze`) once they are shown equivalent, `code_scanning`, the merge queue, no bypass. `30 - wiring` gains the approval rule it had through `10` (an additive change in place, exports first, rollback by restoring the export); `31 - wiring names` keeps its rules; `50 - publishing` is only renamed to `60 - publishing`; `10 - integrating` is retired last, once every family carries its approval rule.
2. **A read-only comparator (GAP2).** `ruleset-compare.sh` compares the effective rules of main **and** of a collector branch before and after, overlaps included, with the supplying ruleset named: PASS, FAIL naming the rule and the branch, UNKNOWN when unreadable or when only one of main and collectors was compared.
3. **Witnesses on the real branches (GAP3).** A list of what is tried on main and on a real collector, the expected block, and for each whether it is demonstrated, inferred or not demonstrated; throwaway branches never stand in for the real ones; stated limits stay stated (the code scanning rule does not act in a merge queue group).
4. **A cut-over that never leaves less protection (GAP4).** Export; create the new set active beside the old (the union is always safe); compare the effective rules; witness; disable the old, never delete it yet; compare and witness again; a quiet period; only then delete. Rollback re-enables the old before the new is touched. The old rulesets are never edited in place, and the old CodeQL workflows stay until the old set is disabled, so CHG39's WIRE-B comes last.
5. **Names follow the shape of their family (GAP5, Kai 12-15).** The shapes are `kaal/<capability>/<name>`, `hotfix/<name>`, `wire/<name>` and `plan/<name>`. A `**` in a ruleset pattern covers one level only, so a name of the wrong depth is matched by no protection (read on 12-15: `hotfix/x/y`, `plan/x` and `plan/x/y` are matched by no ruleset; `kaal/<capability>/<name>` only by `old integration`, since `10 - integrating` has `kaal/**`, which matches `kaal/x`). For each family a naming ruleset refuses creation of every off-shape name: `21 - collector names` (the existing `31 - wiring names` is the model; it enforces the shape only, any capability name is allowed, because the workflow judge, which identifies capabilities by the folders under `packages/`, is what catches a stray capability: Kai, 12-15), `41 - hotfix names`, `01 - plan names`; and `plan/<name>` gets a protection ruleset `00 - planning` (no deletion or force-push; it travels alone to main, whose set judges it). The protection patterns of `20 - collecting` keep covering every depth so that an existing off-shape branch stays protected. The matcher the Case uses is calibrated against what GitHub really matched (`states/calibration.json`, read-only), never assumed.
6. **Questions, not silent choices (for Kai).** Each carries friction or doubt; none is dropped or tightened by this Change:
   - the PR rule on main allows `squash` and `rebase`, but the merge queue only squashes, so `rebase` is unreachable (friction without protection);
   - "up to date with base" plus a merge queue that tests the merged result is partly redundant;
   - `kaal/<capability>/<name>` carries its approval rule only through `old integration` (`10 - integrating` matches `kaal/x` alone), so the approval of the families moves into the family rulesets and requires CodeQL and `prepare hosts` on collectors, which main also requires at promotion (kept for now);
   - the CodeQL job does not fail on alerts, so the required CodeQL contexts prove only that the scan ran; the real gate is the `code_scanning` rule, which does not act in a merge queue group;
   - `old promotion` requires "extra approval for unattributed changes": its purpose here is unclear;
   - the two experiment rulesets (`test`, `00 test`) and the empty `40 - promoting` (to be renamed `50 - promoting`) are leftovers to discuss.
   Trimming is a later Change, one question at a time.

## Because

A governance replacement that is not shown to protect is a gamble on main. The comparator and the witnesses turn "equal or better" from an assumption into evidence, and the order of the cut-over makes a gap impossible by construction.

## Test Cases

[TC744](gaps/GAP1-the-new-set-protects-at-least-as-well.case.test.ts) verifies [GAP1](gaps/GAP1-the-new-set-protects-at-least-as-well.md); [TC745](gaps/GAP2-effective-rules-are-compared-on-main-and-collectors.case.test.ts) verifies [GAP2](gaps/GAP2-effective-rules-are-compared-on-main-and-collectors.md); [TC746](gaps/GAP3-the-protection-is-witnessed-on-the-real-branches.case.test.ts) verifies [GAP3](gaps/GAP3-the-protection-is-witnessed-on-the-real-branches.md); [TC747](gaps/GAP4-the-cut-over-never-leaves-less-protection.case.test.ts) verifies [GAP4](gaps/GAP4-the-cut-over-never-leaves-less-protection.md); [TC748](gaps/GAP5-names-follow-the-shape-of-their-family.case.test.ts) verifies [GAP5](gaps/GAP5-names-follow-the-shape-of-their-family.md). All five are RED today (no new states, no comparator, no witness list, no cut-over). They are Change Cases and die with the Change. TC744 and TC747 judge the declared states by protection, not by friction. **Equivalence of the new CodeQL contexts is not established by any Case**: it is `demonstrated: false` in `equivalence.json` until the witnesses on the real branches show it, and the ACT records it. The DO adds one standing Case, TC749 (`ruleset-compare.case.test.ts` beside the comparator, verifying the comparator's own behaviour). [TC750](gaps/GAP6-the-new-set-alone-protects-every-family.case.test.ts) verifies [GAP6](gaps/GAP6-the-new-set-alone-protects-every-family.md).

## Amendment 1 (CPO review of #5193)

Two corrections, no redesign. (1) B >= A is established for the **new set alone** before the old is disabled, not only for the union with the old; CodeQL equivalence is demonstrated, not assumed (it stays `demonstrated: false` until witnessed). (2) The parity, the cut-over, the rollback simulation and the witnesses extend to **every affected family**, wiring and hotfixing included, preserving their approval protection when `10 - integrating` retires, and the protection of branches of an off-shape name that the old set protects today. New gap **GAP6** with Case **TC750** (the new set alone against every calibrated name, a cut-over step `compare-new-alone` over main, collector, wiring and hotfixing, and witness rows for wiring and hotfixing); `states/before-27362106.json` declares the existing `30 - wiring` (non_fast_forward) as the old state of wiring. TC745 (comparator) gains a case for the four families.

## Order

Collector `kaal/engineering/ruleset-rationalisation` from main. PLAN, DO (the declared states, `equivalence.json`, `witnesses.md`, `cutover.json`, the comparator), ACT, promotion. The execution of the cut-over (every ruleset write, the witnesses) is separate: each ruleset write needs the Owner's own go on the exact step, is applied by Kai's local agent, and uses a runbook prepared like CHG39's. Nothing is written to a ruleset by this Change.

## Out of scope

Any ruleset write (create, enable, disable, delete), trimming or tightening any rule, the CHG39 workflow change (its ruleset steps are superseded by this cut-over once the Owner decides), any WIRE, a CODEOWNERS change, and the two experiment rulesets until they are discussed. The witnesses of the naming rulesets are attempts to create off-shape names on the real patterns (a refusal creates nothing; an unexpected creation is a finding and is removed with the Owner's go).
