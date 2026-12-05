---
id: GAP1
guid: c82bd011-cc46-4099-a433-851e98c90ed2
---

# GAP1 - the Cases of the new Change layout are not discovered

**Current (main):** The carried-Case lister knows only `00-changes/C<n>-<name>` Changes with a `C<n>.md` record. A Change at `02-changes/<id>`, with its change Cases and the enduring Cases beside its requirements, yields no Case, so CI's `run Cases` reports an empty run.

**Target:** For a carried new-layout Change the lister lists the Case files in its folder and the Case files that verify a guid its gaps and blocks name in `targets`, and nothing that is not a Case.

A declaration only: no status and no Case pointer.
