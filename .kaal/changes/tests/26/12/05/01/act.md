# ACT - kaal-tests CHG6 on the T id family

This retrospective covers [CHG6](../../../../../../../packages/kaal-tests/02-changes/CHG6/plan.md), planned in [#3942](https://github.com/Kai-Hacks-AI/KAAL/pull/3942) and delivered in [#3953](https://github.com/Kai-Hacks-AI/KAAL/pull/3953).

## Liked

The Owner's rulings arrived as short sentences (two letters, results belong to the Run) and became one requirement and one scan rule. The review caught three smells before they landed: a change Case that ran the target Case, a requirement that named its Case, and a promoted PLAN that should not be amended. The cleanup moved into the active Change instead.

## Learned

- A gap's change Case tests the delta itself, with its own fixture, and does not run the target Case.
- A requirement states what it asks; the criterion belongs in its Case, and the PLAN names no Case.
- Completed PLANs stay as they were; stale wording is fixed in the next active Change.
- A superseded head produces failing checks right after a push. They are judged again on the current head.

## Lacked

The Skill's rule list does not name `case-id-invalid`, because any Skill edit needs an eval re-run (TC37 pins its hash). Duplicate ids stay with REQ10's trace in C1. Ids of other shapes in other packages switch only when next touched.

## Longed For

The CHG6 promotion to `main`, then the C1 DO and a small Change for the Skill's rule list.

## Closed

CHG6 is closed on its collector. What `main` teaches after the promotion is not claimed here. No npmjs publication, ruleset, WIRE or migration of other packages was done or implied.
