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

Not authorized by this PLAN. Not before the references that T1931 links are on `main`: drift (C187), merge-route (C229) and trusted-steps (C188), and the ratchet reference `modes.md` with the red-Case section (C239), because T1931 holds that each link resolves (amendments 1 and 2). On its merge into the collector `kaal/controls/strategy`: add `packages/kaal-controls/STRATEGY.md` from the blocks recorded for Controls; the entries of the two Cases leave `planned-red.json` and the mirror as each turns GREEN. Evidence in `change.md`: the package lane GREEN.

## Not here

- The machine-read declaration (`kind`, `side`, `reads`) and any control that reads `STRATEGY.md`: open decisions.
- `STRATEGY.md` of the other five packages: each its own Change by its owner, with Engineering supplying the skeleton.
- A roadmap: the strategy states what is the case, and Changes describe the way from A to B.
- Any gate, WIRE, flag, ruleset or workflow change, and any publish.

## Order

Behind the delivery promotions, and after C187, C229, C188 and C239 are on `main`. Whether this gates npmjs is not stated by the Owner: it is not treated as a gate.

## PLAN amendment 1: the three axes of the model (Owner, 30 Nov)

The Owner settled a model of controls on three axes, and the approved PLAN states it differently, so the Requirement and one Case change. Named here, not silent:

- **Type, one per control:** directive, preventive, detective, corrective. The directive type is the required `has:` anchor to an Intent, and the other records direct from there. A corrective control is carried out as a Change and never by Controls.
- **Strategy, how a control judges:** only a strategy that Controls owns entirely stays here: ratchet, drift (its anti-pattern is DRIFT), allowed-red, merge-route and trusted-steps. TDD as a method moves to Change (C273); Controls keeps the allowed-red judges as the generic mechanism, and `tdd.md` stays their guide until the wording moves, which is a separate Change after the 2 Dec delivery.
- **Lifecycle:** off, then advisory, then on. SOAK governs the move to on. It is neither a type nor a way of judging, so it is no longer listed as a strategy.

What changes: F254 now has five sections (Promise, Types, Strategies, Lifecycle, Never) and items 3 to 5 say what each holds; the old item 3 (strategies ratchet, drift, tdd and soak) is replaced. T1930 changes one assertion, the list of sections. T1931 changes the strategies it asserts (ratchet, drift, allowed-red, merge-route, trusted-steps, with `tdd.md` as the allowed-red link) and adds the Types lines, the corrective and directive wording, and the Lifecycle line that makes SOAK neither a type nor a strategy; its title says so. The DO precondition now names the merge-route and trusted-steps references too. Both Cases stay RED and in `planned-red.json` and in the mirror; nothing else changes, and no code.

## PLAN amendment 2: a red that is accepted is no strategy (Owner, 30 Nov)

The Owner decided that every accepted red goes through the ratchet, which Controls owns end to end, and that Controls knows no reason a red is accepted (controls/C239, PLAN #3401). Allowed red is therefore not a strategy of its own, and the strategies that Controls owns entirely are four: ratchet, drift, merge-route and trusted-steps. The ratchet reference is `modes.md`, which now also leads to the red Cases (C239); the earlier link to `adoption.md` named the guide of adopting a ratchet or a control, which both ratchet and drift use. Named here, not silent:

- F254 item 4 lists four strategies and no allowed-red, links `modes.md` for ratchet, and says that a red accepted for a reason is no strategy of its own.
- T1931: `WANT` loses allowed-red and `tdd`, and ratchet maps to `modes`; the title and the list assertion say four strategies; the line that refuses `tdd` as a strategy also refuses allowed red.
- The DO precondition no longer names C222 (`tdd.md`) and names C239 instead.

Both Cases stay RED and in `planned-red.json` and in the mirror; nothing else changes, and no code. The C222 collector is not promoted as it is (C239).
