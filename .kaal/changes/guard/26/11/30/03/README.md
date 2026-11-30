# Guard: STRATEGY.md (PLAN)

Capability: Guard. `guard/C230`, Cases `guard/T1921` and `guard/T1922` (ids from Core).
Collector: kaal/guard/strategy. Destination: main through a separate promotion, queued behind the 2 Dec delivery.

## Request

The masterplan (D6) asks each package for a STRATEGY.md: proposed and open. This PLAN asks it for Guard, so the CPO can decide the shape on one package before the other five follow.

## Change

PLAN of the boundary, travelling alone: guard/T1921 and guard/T1922 in engineering/guard/testing.md, the Change row in engineering/guard/change.md and the RED file engineering/guard/acceptance/strategy.red.mjs. The DO writes `packages/kaal-guard/STRATEGY.md`, ships it with the package (`files`) and writes nothing else.

The strategy follows the shared package-level shape the CPO set in Controls C234 (#3346): **Promise**, **Strategies**, **Never**, in that order, with the frontmatter field `owner` (`owner: guard`) and nothing else machine-read. It is not a different navigation or governance shape for Guard.

- **Promise**: one sentence. Guard runs the checks a repository declares, where it declares them, and answers the same in the pre-push hook, in CI and to an agent.
- **Strategies**: one single-line bullet per way Guard works, each naming the declared form it rests on. Who it serves and how it grows are expressed here, not as headings: a repository with declared checks and the agents and people working in it; one declared form, nested declarations stack and the strictest wins; a missing piece is cannot judge; it runs in audit (answers and reports loudly, never holds) or in enforce (the same answer, and a hold stops the action); the interfaces it aligns with Controls and Testing, by id. It stays portable: it names no consumer.
- **Never**: Guard's boundary, as bullets. It never judges a check, never holds an allowance, never acts, never names a consumer; Controls judges, Testing proves, and Core is optional.

It copies no intent, requirement or change, and holds no date or plan: it states what is the case.

## Verification

- guard/T1921: the package carries STRATEGY.md at its root, it is in `files`, the frontmatter is exactly `owner: guard`, and the sections are Promise, Strategies and Never in order, the promise being one sentence.
- guard/T1922: STRATEGY.md names no particular consumer, states no date or plan, and its Never section says Guard does not judge, does not hold an allowance and does not act.

## Scope

Narrow, documentation only. No code, no declaration, no WIRE, ruleset or retirement.

## Boundary

No WIRE, no ruleset edit, no retirement.
