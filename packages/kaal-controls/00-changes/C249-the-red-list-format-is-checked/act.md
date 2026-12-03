# C249 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried its record. It closes C249 in the collector `kaal/controls/red-list-format-main`. The Change's `planned-red.json` is empty, as the ACT requires. What `main` teaches can only be recorded after the promotion, and is not claimed here.

## Liked

The reader is small and answers the one question that mattered: a list that cannot be read is UNKNOWN with its cause and never an empty list of ids. That keeps the Owner's rule that a malformed list never becomes an empty accepted baseline in the place where it is cheapest to keep, the library, and keeps it out of every consumer. The CPO's review of the DO found one gap, identifiers and references of whitespace only, and the fix was one line of the function, one clause of F260 and one assertion of T1990: the Cases held the shape and not the wording, so the correction was narrow.

## Learned

A reader that is correct is not yet a reader that is used. Nothing on main calls `readRedList`, and the consumers that need it (Engineering's C64 and C65, and Change's shared list migration, C318) are not on main either. The maturity that they need is the library on main, not the collector, and that is a promotion, so the order is fixed by the dependency and not by the preference of any thread: C249 first, then the consumers that import it. A list that is read through a consumer of its own, with its own reading of `reference`, would reintroduce the problem the library solves.

## Lacked

Evidence that an agent that has to read a red list finds `readRedList` and uses it without coaching. The DO shows the function and its Cases GREEN; it shows no consumer, and no trial. The Owner's direction on adoption (2 Dec) asks for actual library use as the evidence, and the first dogfooding for this reader is the consumer that composes the lists, not this Change. Also lacking: a decision on the meaning of `reference` for each kind, which stays with the kind's owner (the reader checks only that it is a visible string).

## Longed For

The first consumer to call the reader on a real list and to hand its ids to the judge, with what it found recorded: whether it needed anything the library does not give (the kind of the list, the place, the reference's meaning), and what the guidance in `red-list.md` lacked. When ART's judges are on main, the reader and the judges compose in the consumer, and the practical adoption probe of C140 applies to that composition rather than to a mechanism of its own.

## Ordering slip and what the requirements thread learned

Added by the requirements thread, which raised the PLAN and the DO, after the ACT above had merged.

**The slip.** The CPO's review of the DO asked for whitespace-only values to be UNKNOWN, with Cases. Kai's rule is that a Case or requirement changed during a DO needs a narrow PLAN amendment first. The change went into the DO first, because the review asked for it there. When the split was asked, the amendment (#3738) was raised, but both PRs had auto-merge armed, and the DO landed before it. The DO already carried the same F260, T1990 and C249 wording, so the collector's content is what the amendment would have given, and #3738 was closed as superseded. The rule was still broken in order. Both causes were mine: auto-merge was armed on the DO before the split was asked, and it was not disarmed when it was.

**Learned.**
- A scan of `main` alone missed C242 and F258, which sat on a collector. F260 was first drafted as the statement of the format and partly repeated F258; it became a check of F258's format. A trace judgement needs the collectors too.
- Merging main into a PR branch made #3497 carry 297 files and fail Branching, Change Isolation and Triggers; the collector held no work of its own, so no SYNC was possible and a fresh collector was cut instead. A retarget does not make running checks read the new base; only a real push does.
- Whitespace is a value: a requirement that says "non-empty string" needs its whitespace case written next to it.

**The observed delivery failure, kept as a scenario for the delivery-chain Controls Change** (Owner/CPO, 2 Dec: correct final content does not prove a correct delivery sequence). What was observed, in order:
1. The CPO review of the DO (#3703) asked for a requirement and Case change (whitespace-only values are UNKNOWN).
2. The change was first made in the DO itself. No control stopped a requirement or Case edit in a DO.
3. The split into a PLAN amendment (#3738) was asked, and raised. Both PRs had auto-merge armed.
4. The approved DO landed first. The amendment was then closed as superseded, because the DO already held its content.
5. Every required check was green throughout. The final collector content was correct. Nothing in the delivery chain recorded or blocked that the amendment came after the DO it amends.

What a delivery control would have had to see: a PR that changes a requirement or Case file while its Change is in its DO phase, and an amendment PR open against the same Change whose merge order is not fixed. Neither exists as a check today.

**Delivered versus proposed.** Nothing in this section is a delivered control. Delivered: none. Proposed, for the delivery-chain Controls Change and the Owner to decide: a check that fails a DO that edits a requirement or Case file the PLAN did not hold; a rule that two PRs of one Change cannot both have auto-merge armed, so an amendment cannot be overtaken by its DO. Also proposed, separate from delivery: a requirements ratchet (an F-file without `serves:` or without a Case fails, the existing gaps can only shrink).
