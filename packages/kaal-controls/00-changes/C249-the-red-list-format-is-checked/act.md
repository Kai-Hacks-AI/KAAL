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
