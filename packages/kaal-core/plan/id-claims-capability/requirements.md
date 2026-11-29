# Id claims for ids unique per capability: Requirements

Each Requirement names, in brackets, the Intents it serves. The shared kinds keep every verdict `core/C251` gives them.

## Nonfunctional

- **core/N35** [core/I52, core/I53]: Adding per-capability kinds changes no verdict for a shared kind. A judgment and a view stay pure, deterministic and independent of order, and input they cannot read is `unknown` with the fact named, never a pass (core/N34).

## Functional

- **core/F141** [core/I52]: A claim of a per-capability kind is one JSON object `{ capability, kind, id }`, as in core/F133, in a file named `<capability>-<kind>-<id>.json`. The name carries the capability, so the same number of one kind in two capabilities is two files and the same number twice in one capability is one path.
- **core/F142** [core/I52]: The adopter gives the first claimable number of each kind. For a shared kind `from[kind]` is a number. For a per-capability kind `from[kind]` is a map of capability to number, and that shape is what makes the kind per capability. A capability absent from that map has not adopted: a claim by it is a `mismatch`, and its uses are not judged.
- **core/F143** [core/I52]: A use of a per-capability kind at or above its capability's first claimable number must be claimed by that capability: `unclaimed` with no claim. A claim by another capability of the same number does not cover it, and is never `foreign`. A record added below the number is `below-start`, an existing one is grandfathered, and `reused` and `duplicate` apply within one capability and kind (core/F135, core/F136, core/F140).
- **core/F144** [core/I52]: `nextClaim(claims, from, kind, capability)` returns, for a per-capability kind, one above that capability's highest claim of the kind, or its first claimable number, and never fills a gap. Without a capability, or for a capability that has not adopted, it is `{ id: null, reason }`. For a shared kind it is unchanged.
- **core/F145** [core/I53]: `claimIndex(claims, capability)` returns the ids that capability has claimed, by kind in ascending order, from the claims alone. It stores nothing. It is `null` with a reason when a claim cannot be read.
- **core/F146** [core/I52]: `idClaimLane(folder, "capability")` builds the claim row for per-capability kinds: kind `id-claim-capability`, add only, the chosen folder as its root, and a name pattern whose capture, the whole file name, is the uniqueness key. It never matches a file name the shared row matches, so one folder can hold both rows.
