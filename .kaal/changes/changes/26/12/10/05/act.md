# ACT - kaal-changes: cross planning is negotiation, and a Change is never a verification target

This retrospective covers [CHANGES CHG10](../../../../../../../packages/kaal-changes/02-changes/CHG10/plan.md): the PLAN [#4750](https://github.com/Kai-Hacks-AI/KAAL/pull/4750), its amendments [#4793](https://github.com/Kai-Hacks-AI/KAAL/pull/4793) and [#4817](https://github.com/Kai-Hacks-AI/KAAL/pull/4817), and the DO [#4774](https://github.com/Kai-Hacks-AI/KAAL/pull/4774).

## Liked

The rule ended up small. Every Test Case verifies a Gap, a Block or a Plan of its own package; `check` reports a `verifies` guid outside the package as written, and a guid that is a Change of the package as a verification target. A Plan with its own identity yields no fact, and a legacy `plan.md` without a record carries the Change identity and is not a target. Cross planning is only negotiation: a Block may reference a Gap elsewhere and neither side is committed.

## Learned

- The first design (a plan Test Case naming a foreign Change) was cross-verification in disguise; the CPO's reading of the relationship table corrected it twice. Read the semantic table before designing a relationship.
- A Block must not carry a Gap field: CHANGES knows nothing of Blocks. Say what a capability does not know before adding a field.
- Fixtures must carry the guid they claim to test (a `plan` fixture with a random guid proved nothing).
- A DO approved before its PLAN is amended must be re-reviewed after the rework; say so on the PR.

## Lacked

The verb by which a Block references a Gap of another capability is still to be agreed (PLANS defines it). Until then no Block-to-Gap reference exists in code or Skill.

## Longed For

Promote CHG10 so consumers get the check on `main`. CHG11 (`list [<kind>]`) and CHG12 (types and the standard change `wire`) continue on their own collectors.

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-cross-planning-plan`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
