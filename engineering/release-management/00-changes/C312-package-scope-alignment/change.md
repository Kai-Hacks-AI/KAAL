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
3. Capability autonomy holds: the renamed package still depends on KAAL packages only through Foundation and Hosting.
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

## Out of scope
Other unscoped packages on main (`kaal-architecture`, `kaal-backlog`, `kaal-engineer-skill`, `kaal-graph`, `kaal-review`) are not part of this authorization; Release notes them for the Owner and changes nothing. No publication, tag, ruleset, WIRE or private-flag change.

## Cases (drafts, RED today)
- T2100: no file in the tree names `kaal-core` or `kaal-testing` as a package outside the renamed owner's history notes. Red today.
- T2101: each renamed package's manifest name equals `@kaihacksai/<dir>` and `private` is unchanged.
- T2102: a consumer fixture naming the old package fails with a stated cause.
Ids provisional (Core assigns Case ids at the DO).

## Not in this Change
No rename, no consumer update, no publication, no WIRE.
