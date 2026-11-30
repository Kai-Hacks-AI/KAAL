# C240 change

## Reason

The Owner (30 Nov) asked that the choice of a strategy be argued backwards: what do you want to control, then the strategy, then the controls. Going forward from the type requires the reader to know the answer already. C238 holds the forward order: its steps are outcome, type, behaviour, strategies, reference, and its diagram goes from the outcome through the types to the strategies. This Change turns it around and keeps C238's other work (the four references, where to read, portability). It is guidance only, and the list of subjects is open on purpose: the Owner asked to raise the first questions and leave room for more.

## PLAN

1. Record the intent I62, the Requirement F257 and the Cases T1950, T1951 and T1952, enduring and RED now.
   - T1950: the five steps of `## Choosing a strategy` in order (what you want to control, find it in the tree, every strategy that fits, read the reference, write the control and pick its type), the type named in the last step only, no type or response word before it.
   - T1951: the diagram of `strategy-selection.md` starts at `What do you want to control`, passes the checker `problems()` (subjects are short plain questions with no type or response word and one way in, each subject leads to a strategy, the directive type or an outlet, a type leads on to nothing, dotted edges join strategies only, every node is reachable, and the scenarios follow the diagram), holds the five seed subjects and the three outlets, and no outlet leads on.
   - T1952: the list is open. A subject added by one edge from `start`, one edge to a strategy, a directive or an outlet, and one scenario row keeps the checker silent, including a two-strategy subject and an outlet; nine broken subjects are each found (no scenario, no way out, a type or a response word in its label, a sentence, a type leading on to a strategy, a scenario of a type the strategy does not lead to, a scenario of an unknown subject, a second way in).
   - All three run GREEN against a scratch copy that holds the DO text, and each of ten mutations is caught: a type leading to a strategy, a changed start label, a response word in a subject, a scenario of an unknown subject, an outlet that leads on, a scenario the diagram does not support, a missing directive node, a type named in step 1, a changed step 2 and a last step without the type.
2. Amend C238, named here and not silent:
   - F255 item 1 keeps the section, the two statements and the link and hands the order to F257. Item 2 keeps the four strategies, the remark on directive controls and the dotted edge, and hands the direction to F257. Item 3 keeps `Where to read` and the copy rule, and hands the scenarios to F257. Item 4 now says the eligible types equal the types the diagram leads on to from the strategy, which is the same set read in the new direction.
   - T1944 no longer holds the step words (T1950 does). T1945 no longer holds the direction, the reachability and the scenarios (T1951 and T1952 do); it keeps where to read, the remark on directive controls, the copy check, the label length and portability. T1946 only changes its title. `tree.mjs` reverses `typesOf` and gains `problems()`.
3. `planned-red.json` of this Change (schema `kaal-change/planned-red@1`, `reference: controls/C240`) lists T1950 to T1952, and `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## The seed and the open list

Seed subjects, each with its answer: how much is wrong and must it not grow (ratchet), does what is live match the record (drift), what path did a change take (merge route), who did the step (trusted steps), what behaviour is required (directive). Three outlets are pitched here for the Owner to confirm, because a question must be able to end outside the strategies: is the control ready to be enforced (the lifecycle rule, advisory first, SOAK governs the move to on; it shows that a control ran and gave a verdict, not that the verdict was right), does the thing work (a Case, not a control), and how is the work done (a work method, not a control).

The trial thread found subjects that are not yet seeds. All map to a strategy that exists, so none is added now; they are the first candidates for the open list:
- is the evidence itself trustworthy: trusted steps, or a ratchet on a Case;
- is the shipped artifact what was built: drift;
- is a record stale or without an owner: drift on declarations;
- a limit or threshold (such as the counts that SOAK uses): ratchet-like, flag only.

Time is a gap: an exception that must lapse has no strategy. It is flagged here and not filled. The trial's source was shallow and secondary, so these candidates are a starting list and no finding.

## DO

Not authorized by this PLAN. After C238's DO conditions (C187, C229, C188 and C239 on `main`), and in the same collector, Markdown only: `SKILL.md` gets the section with the five steps, and `references/strategy-selection.md` gets the diagram, `Where to read` and `Scenarios`, as in the scratch copy that proved the Cases. The two DOs (C238 and C240) can be one pull request, as C240 only changes their wording. The entries of T1950 to T1952 leave `planned-red.json` and the mirror as each turns GREEN.

## Not here

- A comprehension check that an agent chooses well from the tree (a Case proves structure only; it stays unknown until the trial runs it).
- A new strategy, a time strategy, a script, a control, a gate, a WIRE, a flag, a ruleset, a workflow, a migration or a publish.
- The outlets and any subject beyond the seed are the Owner's to confirm or change; each is one edge and one row.

## Order

After C238's PLAN amendment 1 (#3409) is on the collector. Independent of the 2 Dec delivery gates.
