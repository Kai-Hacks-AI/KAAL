# release/C312 PLAN: package scope alignment (Release coordinates)

## Reason
Owner (2 Dec, second review pass, section 3): "Core and Testing adopt the `@kaihacksai/*` package scope. Respective capability owners implement their changes, coordinated by Release." Every KAAL package published to npmjs is `@kaihacksai/*` (standing rule). On main today `packages/kaal-core` is named `kaal-core` and `packages/kaal-testing` is named `kaal-testing`; the other packages that are to be published already carry the scope. This PLAN says how the two renames are coordinated so that neither breaks a consumer. It authorizes planning only.

## Who does what
- **Core** renames `kaal-core` to `@kaihacksai/kaal-core` (core/C314). **Testing** renames `kaal-testing` to `@kaihacksai/kaal-testing` (Testing's Change, id C315). Each owner changes its own package, its own documentation and its own Cases.
- **Release coordinates**: order, the one-time check that no consumer is left on the old name, and the evidence that nothing was published. Release changes no package it does not own.
- Controls, Guard, Hosting and Engineering consume these packages: each updates its own reference when its owner's rename lands, in its own Change, not in the owner's.

## Contract of a rename (what each owner's Change must show)
1. The package name, the workspace entry, every import or `exports` reference and every Skill, script and AGENTS.md reference to the old name resolve to the new one. Discovery is dynamic: a Case searches the tree for the old name instead of trusting a list of places (RIGID: no maintained census).
2. `private` and `version` are unchanged; nothing is published, packed for release or tagged.
3. Capability autonomy holds: the renamed package still depends on other KAAL packages only through Foundation and Hosting (the restriction is among KAAL packages; legitimate third-party dependencies are unaffected).
4. A consumer that still names the old package fails visibly (UNKNOWN or FAIL, never a silent resolve to something else); within a promotion unit no such consumer exists.
5. The npm name is checked for availability under the scope by reading, not by publishing.

## Order and the red-main problem
A bare rename turns main red: about 54 files outside `packages/kaal-testing` use the bare specifier `kaal-testing` (Change 12, Graph 3, Review 3, Core 2, Engineer-skill 1, Engineering 1, the lockfile 1, about 31 in the Engineering instance), and Core's rename has the same shape (2 consumers named so far). So "owner first, consumers later" is wrong. Options:
1. **One collector per rename, all consumer edits inside it, promoted as one unit.** The owner's rename and each consumer owner's mechanical sub-PR (its own files only) are PRs into the same collector; main only ever sees the whole.
2. **A temporary npm alias** keeping the bare name resolving. Rejected: a consumer on the old name resolves silently, which breaks contract item 4, and a temporary alias tends to stay.
3. **The renamer edits every consumer.** Rejected: it crosses the ownership boundaries (each consumer owns its own files).
**Recommendation: option 1.** It keeps main green at every promotion, keeps each owner editing only its own files, and leaves nothing silent behind. Promotion stays strictly sequential: Core's unit and Testing's unit are two separate promotions, one after the other, in the Owner's queue; they are not combined. The choice between the options goes to the Owner.
The set of consumers is found by searching the tree for the old name in the DO (never from a list kept in this PLAN), and the same search is the last Case of each unit.
Release reports the state of both units; it does not hold either. Ids: Testing opened its PLAN (#3705) under the provisional id C89, to be confirmed by Core against the id Core named for it (C315).

## RC-first consumption (CPO and Owner direction, 2 Dec, comment on #3707)
Where feasible, consumers qualify against the **renamed release candidate** instead of waiting for a stable release.
- **Bootstrap RC.** One initial bootstrap RC publication per renamed package (Core, Testing) may establish the common automated publication route, with KHAI CVI as the reference. It is coordinated with release/C313 (the publication workflow): C313 defines the route and its gates, this Change only names the two packages as its first users. The first publication stays manual by the Owner and each RC needs the Owner's own authorization. **This PLAN authorizes no publication.**
- **Consumers qualify against the RC.** A consumer's reference update is trialled against the renamed RC as distributed (installed from npmjs under `next`, after the Owner's approval of that RC) where that is feasible, and no stable publication of the renamed package is required for it. Where it is not feasible (the RC is not yet published, or the consumer cannot install from the registry in its lane), the consumer qualifies against the unit's collector as in the order above, and says so.
- **Owner-specific edits stay with their owners.** Each consumer owner edits only its own files in the sub-PRs of the unit; the renamer edits no consumer.
- **Coherent sequential promotion.** Core's unit and Testing's unit promote one after the other, never in parallel; a unit is promoted whole (rename and all consumer edits), so main never holds half of a rename. A bootstrap RC of a package does not reorder the queue.
- **Obsolete references stay visible.** Until its unit has promoted, a reference to the old name is not hidden or aliased: it fails or reports UNKNOWN with a stated cause, and the closing search of each unit lists any that remain. Nothing is silently resolved.

## Dependency maturity at the boundaries of a rename (Owner, third review pass)
Four states are kept apart: **(1) main delivery**, **(2) consumable release candidate**, **(3) stable published package**, **(4) consumer adoption**. The minimum maturity required at each boundary here:
- A consumer's reference update needs the renamed package at **(1) main delivery, inside the same promotion unit** (the unit holds the rename and the consumer edits), and its **qualification** needs a **(2) consumable RC** where feasible. It never needs (3) stable and never needs (4) the adoption of any other consumer.
- Among KAAL packages, a capability package depends only on Foundation and Hosting, never on another capability package, including as a development dependency on Core; this says nothing against legitimate third-party dependencies. A consumer that names Core or Testing today as a dependency of a capability package is a finding of the unit's closing search, not something this rename may paper over; Engineering, as a consumer of KAAL, may adopt several packages.
- The four are kept apart from package dependencies, functional prerequisites between Changes, and integration concerns: this Change moves names, it adds no functional prerequisite.
**No permanent aliases and no silent obsolete-name resolution** (already contract item 4): a temporary alias is not used even inside the unit. Testing's PLAN (#3705, Testing's C315) is aligned with this one: it demonstrates **independent consumption of the renamed RC** (installed from the registry in a scratch project, not merely resolved through the workspace), preserves the package's existing interfaces, and Testing owns the package's correctness while Release owns its publication (release/C313).

## Related Changes and the scope of this coordination
The owners' PLANs are Core's release/core C314 (#3718, collector `kaal/core/package-scope`) and Testing's C315 (#3705, collector `kaal/testing/package-scope`), both on the same option 1: one collector per rename, no alias. **The coordinated rename is a bounded migration, not a precedent for combining independent capability deliveries** (CPO, 2 Dec, approving this PLAN): it is justified only because a bare rename turns main red, and independent capability Changes remain independently delivered and promoted.

## Out of scope
Other unscoped packages on main (`kaal-architecture`, `kaal-backlog`, `kaal-engineer-skill`, `kaal-graph`, `kaal-review`) are not part of this authorization; Release notes them for the Owner and changes nothing. No publication, tag, ruleset, WIRE or private-flag change.

## Cases (drafts, RED today)
- T2225: no file in the tree names `kaal-core` or `kaal-testing` as a package outside the renamed owner's history notes. Red today.
- T2226: each renamed package's manifest name equals `@kaihacksai/<dir>` and `private` is unchanged.
- T2227: a consumer fixture naming the old package fails with a stated cause.
Ids provisional (Core assigns Case ids at the DO).

## Not in this Change
No rename, no consumer update, no publication, no WIRE.
