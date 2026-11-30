# C3 change

## PLAN

1. Amend defect/F1 with the rule that a record carries no list of Test Cases, and add the gap G116. The Test Cases T1992, T1993 and T1994 sit beside F1 as `T<n>.test.mjs` and are listed in `planned-red.json`.
2. Observe the expected RED against `main` (`evidence.md`) and show that each can pass on a throwaway copy that holds `draft/`.
3. The PLAN changes no package file besides the F1 text. `draft/` holds the intended script change for review only.

## Ids

Assigned by Core: Change defect/C3, gap G116, Test Cases T1992, T1993, T1994. No new Requirement: F1 is amended.

## Rules

- The link is the Case header. A Case named only in a record's `tests` counts for nothing (T1993).
- A record with a `tests` field is reported as `stray tests <defect>`; a clean record is not. The run still exits as a complete discovery, because the field is a finding about a record, not an unreadable location (T1992).
- The state and the Case lines come from the pointing Cases alone, beside a stray list that disagrees (T1994).
- No upward link: a Defect is observed, so the record is not required to name an Intent or a Requirement.

## DO

Not authorized by this PLAN. On its merge, which is the go for the DO: apply `draft/` to the script, remove the three entries from `planned-red.json` as each Case turns green, and add one sentence to the Skill reference on records. Nothing is wired to CI.

## ACT

A 4L retrospective in `act.md`.

## Left open

1. Removing `tests` from the records of Hosting (`06-defects`) and Testing (`15-defects`) is each owner's Change; until then the stray lines are the list of what is left.
2. Whether a stray should one day fail a gate is the consumer's policy, and an adopter's small control would judge it. Defect only reports it.
3. Where Defect records live (D4 says `15-defects`) belongs to each package's layout migration under Engineering.

## Not in this Change

No script change on `main`, no CI wiring, no control, no edit to Hosting or Testing records.
