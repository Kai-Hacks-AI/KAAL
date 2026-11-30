# C238 change

## Reason

The CPO agreed (30 Nov) that an agent must be able to choose a strategy from the Skill alone. The Skill teaches the four types and then points at one reference per strategy, with no way from "what must be controlled" to "which strategy". The agreed model has two independent dimensions: the type (directive, preventive, detective, corrective) and the strategy (how a control judges). A strategy is reusable across eligible controls and is no framework of its own; a type does not fix a strategy; a control may follow several. The principle: the Skill teaches selection, the references teach application, and each control supplies its own declaration and evidence. This Change adds the selection, and gives the five references of the strategies Controls owns entirely (ratchet, drift, allowed-red, merge-route, trusted-steps) one common shape. It is guidance only. Soak is the lifecycle rule and is not in the tree.

## PLAN

1. Record the intent I60, the Requirement F255 and the Cases T1944, T1945 and T1946 (plain `.test.mjs`, with the helper `tree.mjs` beside them, which is no Case), enduring and RED now.
   - T1944: `SKILL.md` has the section `## Choosing a strategy`: five numbered steps (outcome, type, behaviour, strategies, reference), at most 20 lines, the statements that a type does not fix a strategy and that more than one strategy may apply, a link to `references/strategy-selection.md` that exists, and no control id, record id or repository path.
   - T1945: `strategy-selection.md` holds one `flowchart TD` that parses, reaches the four types and the four strategies from `start`, leads the directive type to its Intent and states that it often needs no enforcement strategy without forbidding one (eligibility is each strategy's own purpose), has no one-to-one mapping (drift is reached from more than one type, and a dotted edge joins two strategies used together), keeps labels short and without sentences, lists `## Where to read` with one linked and existing reference per strategy, and `## Scenarios` of at least five generic rows that the diagram supports and that cover ratchet and drift and one case of two strategies. No line of it copies a line of a reference.
   - T1946: each of the four references has the six sections in order (Purpose and applicability, Eligible control types, Required declarations and evidence, How to apply it, How outcomes are judged, Completion, transition or retirement), and its eligible types equal the types the diagram leads to it. `drift.md` has `## Detecting divergence` (detective, never the corrective control) and `## Authorised correction` (corrective, carried out as a Change, names the identity). `modes.md` never names drift and `drift.md` never names a ratchet. None of them depends on a particular control id, record id or repository path (platform terms may be examples).
   - All three run GREEN against a scratch copy of the package (references taken from the drift, merge-route and trusted-steps collectors, and the scratch files described under DO). Each of these mutations is caught: the dotted edge or an edge to a second type removed, an unreadable or sentence-long label, a misspelt eligible type, a section renamed or removed, drift naming a ratchet, modes naming drift, a control id, a record id or a repository path in a reference, a sentence that forbids a strategy for a directive control, a broken link, a scenario the diagram does not support, a missing step or sentence in `SKILL.md`, and the detecting section speaking of the corrective control or the correction not saying it is carried out as a Change.
2. `00-changes/C238-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C238`) lists T1944 to T1946. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## Review 1 (CPO, #3390)

Two amendments were asked before approval, and are made in this PLAN: (1) the tree no longer says that a directive control has no strategy: type and strategy stay independent, the diagram only remarks that a directive often needs no enforcement strategy, and applicability is stated by each strategy's purpose and its eligible types; (2) the blanket ban on words such as `workflow` and `GitHub` is replaced by the portability contract (no dependence on a particular control, record, repository path or platform-specific implementation to select and apply a strategy; examples and explanatory terms allowed). F255 items 2 and 7 and the three Cases change accordingly. The mechanical part of the contract is a Case, and the semantic part (a platform detail used as a prerequisite) is left to review and the comprehension check, which a Case cannot show.

## DO

Not authorized by this PLAN. Not before the references that it reshapes are on `main`: drift (C187), merge-route (C229), trusted-steps (C188) and the red-Case section of `modes.md` (C239), the same condition as C234 (amendment 1). On its merge into the collector `kaal/controls/strategy-selection`, Markdown only:
- `SKILL.md` gains the section `## Choosing a strategy`: the five steps, two sentences and one link.
- `references/strategy-selection.md` is new: the diagram, `## Where to read` and `## Scenarios`. The diagram is the Mermaid one the CPO suggested. It sits in `references/` and the steps stay in text in `SKILL.md`, because an agent follows text more reliably than a diagram; the Owner confirms.
- The four references get the six sections. They are reorganised only where needed: existing paragraphs keep their words and move under the new headings, and each reference gains short sections for what it lacks (eligible types, completion or retirement). `modes.md` keeps its name, which the Skill and `declaring-controls.md` already use. The one-line pointer to drift that C187 adds to `modes.md` leaves it (the pointer is in `declaring-controls.md` and in the tree), and the words "the way a ratchet does" leave `drift.md`.
- `drift.md` separates `## Detecting divergence` from `## Authorised correction` without changing what the judge does.

Evidence in `change.md`: the diff touches Markdown under `skills/` only, no script, no control and no declaration; the package lane stays GREEN; the entries of the three Cases leave `planned-red.json` and the mirror as each turns GREEN.

## Not here

- A comprehension check. That an agent unfamiliar with KAAL really picks the right strategy is not shown by a Case, which proves structure only. It is offered as one more question to the comprehension trial (#2933) with scenarios that are not in the file. That is evidence, not a gate of this Change, and until it is run the claim stays unknown.
- Any change to a script, judge, control or declaration, a new strategy, and the wording that moves TDD out of Controls (Change C273 and a separate wording Change after 2 Dec); `tdd.md` keeps its text and gains headings only.
- C234's `STRATEGY.md` maps ratchet to `adoption.md`, which is the adoption guide shared with drift. Whether its ratchet link should now be `modes.md` is a one-line question for a later amendment of C234. Not decided here.
- Any gate, WIRE, flag, ruleset, workflow, migration or publish. Nothing is activated.

## Order

Independent of the 2 Dec delivery gates. After C187, C229, C188 and C239 are on `main`, and not before the layout migration moves the Skill if that moves it. Whether it counts as the npmjs docs gate is not stated by the Owner: it is not treated as a gate.

## PLAN amendment 1: a red that is accepted is no strategy (Owner, 30 Nov)

The Owner decided that every accepted red goes through the ratchet, which Controls owns end to end, and that Controls knows no reason a red is accepted (controls/C239, PLAN #3401 approved). Allowed red is therefore no strategy of its own, and the tree, the list of references and the Cases name four strategies: ratchet, drift, merge route and trusted steps. Named here, not silent:

- F255 items 2, 3 and 4: the diagram ends at four strategies and says a red accepted for a reason has no node of its own; `Where to read` has four bullets (no `tdd.md`); the shape applies to four references.
- T1945 and `tree.mjs`: the strategy map and the display names lose allowed red, and the number of `Where to read` bullets is that of the map. The `Scenarios` rule is unchanged. The scenario that taught allowed red is replaced by a ratchet one (a list of Cases that are red on purpose may only shrink), which the diagram supports from the preventive type.
- T1946: its title says four references.
- The DO no longer reshapes `tdd.md` and no longer waits for C222. It waits for C239 as well, because the DO adds one sentence to `modes.md`, where C239 adds another.
- C238.md and I60.md drop allowed red from their lists.

The three Cases stay RED and in `planned-red.json` and in the mirror; nothing else changes, and no code. The C222 collector is not promoted as it is (C239).

## PLAN amendment 2: the order is argued from what is controlled (Owner, 30 Nov)

The order of the steps, the direction of the diagram and the scenarios are now held by controls/C240 (F257, T1950 to T1952), which names the amendments of F255, T1944, T1945, T1946 and `tree.mjs`. Everything else here stands.
