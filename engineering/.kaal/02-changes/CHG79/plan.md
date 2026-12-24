---
id: CHG79
guid: a69b9b20-9b4b-4ca7-a77a-a3b6b04e2d67
---

# PLAN - state the promotion rule as the Owner decided it: independent promotions in parallel, dependent or conflicting ones sequenced

## Why

On 23 December the Owner lifted the blanket restriction of one promotion at a time: independent promotions may proceed in parallel, dependent or conflicting ones are sequenced, and every verification, validation and approval gate is unchanged. Two live texts still state the old rule as a standing control or template wording, so an Agent or a reviewer who reads them is told something the Owner no longer holds. This PLAN proposes only the wording: no DO, WIRE, ruleset or setting.

## From

- `engineering/controls/README.md`, control `one-promotion` ("One promotion at a time"): I1 says promotions go up one pair at a time, F1 says at most one promotion pair is open at a time, A1 calls it a directive kept by hand.
- `engineering/release-management/05-src/wiring/templates/sync.md`, the Reason comment: "name the promotion candidate and its place in the promotion queue, preferring one promotion at a time". Its standing Case T653 (`release-management/00-changes/C45-sync-template/T653.test.mjs`) requires the words `one promotion at a time`.

## To

1. The `one-promotion` control keeps its id, its I1/F1/A1 shape and its assurance structure, and states the decided rule: each promotion is validated against the `main` it lands on; independent promotions may run in parallel; a promotion that depends on or conflicts with another open one is sequenced after it and validated afresh once that one has landed. The heading no longer says "One promotion at a time". The assurance keeps its honesty (a directive kept by people and Agents, an operation claim not yet read from records) and names the Owner's decision of 23 December. Nothing is said to relax any gate. (GAP1)
2. The SYNC template's Reason comment keeps "promotion queue" and replaces "preferring one promotion at a time" with: independent promotions may run in parallel, and a SYNC for a promotion that depends on or conflicts with another open one says which and is sequenced. The other words T653 requires stay. (GAP2)
3. **T653 is restated** (a Case change, so named here): its list of required words drops `one promotion at a time` and requires `in parallel` and `sequenced` instead. Every other required word stays.

Left alone on purpose: the legacy `branching` text, old Change files, the A106 mapping, and the controls I63 and CTL32. They are prior art or records, not a standing statement of the rule.

## Because

A rule that is stated wrongly is followed wrongly. The decision is the Owner's and is dated; the texts should say it without changing any gate.

## Test Cases

- [TC791](gaps/GAP1-the-one-promotion-control-states-the-decided-rule.case.test.ts) verifies [GAP1](gaps/GAP1-the-one-promotion-control-states-the-decided-rule.md). It reads the `one-promotion` section of the controls README: no "one pair at a time", no "at most one promotion pair", no "One promotion at a time" heading; it says `in parallel` and `sequenced`; the I1, F1 and A1 labels and the `Mechanism level` line stay.
- [TC792](gaps/GAP2-the-sync-template-states-the-decided-rule.case.test.ts) verifies [GAP2](gaps/GAP2-the-sync-template-states-the-decided-rule.md). It reads the template's Reason chapter: `promotion queue` stays, `preferring one promotion at a time` is gone, `in parallel` and `sequenced` are present.
- T653 (standing) is restated as above and stays green after the DO.

Both new Cases are RED on main. The DO shows each RED against a restored old wording and the restated T653 RED against a template that lacks the new words.

## Order

The collector `kaal/engineering/promotion-wording` is cut from main. PLAN, then DO (two small text edits and the T653 list), ACT, promotion. It is independent of the HOSTS lanes Change (CHG75) and of every WIRE.

## Amendment 1 - T650 holds the template equal to its draft, so the draft moves with it

Running the Cases that read the SYNC template (release-management C45, C46, C53, C54, C63 and C27, compared before and after the DO edit) shows one more standing Case the DO reaches: **T650** (`release-management/00-changes/C45-sync-template/T650.test.mjs`) asserts that `05-src/wiring/templates/sync.md` equals its draft, which is the fenced draft in `release-management/00-changes/C45-sync-template/interface.md`. The PLAN said old Change files stay untouched; this one cannot, because the draft is what T650 compares the template with.

- The DO changes the same sentence in the draft in `interface.md` (the `preferring one promotion at a time` text) to the identical new wording, and nothing else in that file.
- **T650 itself is not changed.** It stays as it is and is green before and after. It is the Case that proves the two copies stay equal.
- T653 is restated as the PLAN says. Every other Case in those six Changes gives the same result before and after the DO edit (the two that fail on main, T284 and a missing-source case of C27, fail before and after, unrelated).
- Nothing else in the PLAN changes: the legacy `branching` text, other old Change files, A106, I63 and CTL32 stay untouched.
