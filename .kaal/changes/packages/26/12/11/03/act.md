# ACT - A package declares its consumer AGENTS.md (CHG31)

This retrospective covers the PLAN [#4940](https://github.com/Kai-Hacks-AI/KAAL/pull/4940) and the DO [#4953](https://github.com/Kai-Hacks-AI/KAAL/pull/4953), on the collector `kaal/engineering/kaal-packages-chg31`.

## Liked

The need came from PLANS CHG8 and the review of its first form made the Change better. Owner and CPO asked to keep two things apart: the invariant that a development AGENTS.md is never delivered as consumer guidance, and the transition that breaks no existing package. The declared field `kaalBuild.agents {source}` follows the pattern already on main (the consumer declares the build, Pick executes), Pick places the file at `dist/AGENTS.md` and the receipt covers it. A legacy undeclared delivery keeps its verdict and exit code and is reported as an `advisories` entry; hard enforcement stays a separate Owner decision, and each capability owns its own correction.

## Learned

- Put the target and the route to it in the PLAN as separate things. The first PLAN named a follow-up and the review turned it into a staged adoption with owners.
- Name an alternative for the owner to choose when the PLAN recommends one. The fixed-file convention stayed written down and cost nothing.
- Reconcile the suite count in the retrospective. The whole suite ran 121 Cases: 120 passed, 0 failed, 0 skipped, and 1 is reported as UNKNOWN, not passed. That one is TC78, the CHG26 block Case for Engineering CHG48. It reads a supplied Observer report, and a run without a report says "UNKNOWN: no Observer report supplied". It is a to-do result by design, not a failure and not a pass.

## Lacked

- The adoption by the capabilities: GUIDES, PLANS and any other package that ships an `AGENTS.md` through `files` still deliver a development file copied through, and now get an advisory. Their own Changes declare their consumer file.
- A workflow view of the advisories across packages: Engineering's prototype, as the staged route describes.

## Longed For

The migration of the capabilities, then the Owner's decision on enforcement. CHG29 (verify package source and artifact) after CHG26 is promoted.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No npmjs staging or publication, WIRE, permission or ruleset change was done or authorized, and no other package was changed.
