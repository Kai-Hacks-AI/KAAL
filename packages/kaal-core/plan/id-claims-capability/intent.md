# Id claims for ids unique per capability: Intent

This is `core/C218`, a PLAN Change. It ships no code. A DO turns its planned tests GREEN. The id is provisional until Release confirms it.

`core/C251` made a claim of a shared number exact: a Change or a Case number is one file, claimed before its content, and the lane refuses a second claim of the same number. It covers only the kinds whose numbers are shared across capabilities. The ids that are unique per capability, an Intent, a Gap, an Architecture element, a Requirement, a Need or a Control, have no claim. Two threads of one capability still take the same next number, and the clash is found only when real content carries it.

The Owner decided (D8) that each capability has a mandatory id index, that an individual claim travels on a lightweight fast path like backlog items, that there are no block reservations, and that the index prevents collisions and gives fast discovery. This Change closes the gap C251 left, and stays inside C251's shape.

- **core/I52.** An id that is unique per capability is claimed before content uses it, as a number shared across capabilities is: one exact claim, no block, no stopgap. The claim names the capability, so two capabilities may hold the same number of such a kind, and one capability can never hold it twice.
- **core/I53.** What a capability holds is discoverable at once. The index of a capability is a view derived from its claims, never a second store that can drift from them.

Not in this Change: the claim folder and the first claimable number of any capability (Engineering's), the lane's table, judge and activation (Release's, and the Owner's go), the control that runs the judge on a Change (Change's), claims for ids already in use, and the registry's other entries and its location, which is core's registry contract Change. It decides nothing about the technical identity of `core/C164`.
