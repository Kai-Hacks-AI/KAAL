# Package scope: Intent

This is `core/C314`, a PLAN Change. It ships no code. A DO turns its planned tests GREEN. The id is provisional until Release confirms it. It is Core's part of `release/C312`, the Owner's package scope alignment of 2 Dec 2026, which Release coordinates and which Release's publication workflow (`release/C313`) builds on.

Every KAAL package published to npmjs is `@kaihacksai/*`. On main this package is still named `kaal-core`. Its own Cases, its README and its documents import it by that bare name, and so do other capabilities' files (Change, Engineering and the workflows), which those owners edit, not Core.

- **core/I57.** The package is named `@kaihacksai/kaal-core`. Core changes its own manifest, its own imports, documents, Skill and Cases, and nothing that another owner holds. No old name keeps resolving: a reference to `kaal-core` that is left over fails or reports UNKNOWN with a stated cause, and is never resolved silently, by an alias or otherwise.
- **core/I58.** The renamed package is consumable as it will be published, not only through the workspace. A packed artifact installs into a scratch project under the new name and loads, and nothing is published, tagged or released by this Change.

Not in this Change: any edit to another owner's files (each consumer updates its own reference in its own sub-PR of the unit, per `release/C312`); publication, a tag, a version or the `private` flag; removing Core's development dependency on `kaal-graph` (the dependency alignment Change); the Owner's choice between the rename options in `release/C312`.
