# C234 change

## Reason

The Owner confirmed (D6) that every package carries a `STRATEGY.md`: direction, priorities and trade-offs, never a copy of Intent, Requirements or backlog. Controls has none, so its promise, its strategies and its limits are found only by reading records. The placement model records the blocks for each product (promise, strategy, never) as the source of each package's file. This Change adds the Controls file and holds its shape in two Cases. It changes no code and adds no machine-read declaration: whether the frontmatter becomes the declaration of boundaries (`kind`, `side`, `reads`) is an open decision, so the file carries only `owner`.

## PLAN

1. Record the intent I59, the Requirement F254 and the Cases T1930 and T1931 (plain `.test.mjs`), enduring and RED now.
   - T1930: `STRATEGY.md` exists at the package root with the frontmatter exactly `owner: controls` and the sections Promise, Strategies and Never in order; the promise is one sentence of at most 200 characters and is the promise of Controls; there is no date and none of the words `will`, `planned`, `roadmap`, `upcoming`, `next`, `TODO`; and no line of it copies a line of any intent, requirement or change text of the package.
   - T1931: Strategies has exactly one bullet each for ratchet, drift, tdd and soak, each one line with one link to the Skill reference that exists (`adoption.md` for ratchet, `drift.md`, `tdd.md`, `soak.md`); Never is a list of at least three bullets and says the package never runs a Case, never keeps an aggregate list and never knows where it runs.
   - Both run GREEN against a scratch `STRATEGY.md` (not committed) with the three references that are not yet on `main` stubbed. Mutations each caught: another owner, a renamed section, a second sentence in the promise, a missing or renamed strategy, a link that does not resolve, a changed or extended Never line, a date line.
2. `00-changes/C234-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C234`) lists T1930 and T1931. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## DO

Not authorized by this PLAN. Not before the drift (C187), tdd (C222) and soak (C226) references are on `main`, because T1931 holds that each link resolves. On its merge into the collector `kaal/controls/strategy`: add `packages/kaal-controls/STRATEGY.md` from the blocks recorded for Controls; the entries of the two Cases leave `planned-red.json` and the mirror as each turns GREEN. Evidence in `change.md`: the package lane GREEN.

## Not here

- The machine-read declaration (`kind`, `side`, `reads`) and any control that reads `STRATEGY.md`: open decisions.
- `STRATEGY.md` of the other five packages: each its own Change by its owner, with Engineering supplying the skeleton.
- A roadmap: the strategy states what is the case, and Changes describe the way from A to B.
- Any gate, WIRE, flag, ruleset or workflow change, and any publish.

## Order

Behind the delivery promotions, and after C187, C222 and C226 are on `main`. Whether this gates npmjs is not stated by the Owner: it is not treated as a gate.
