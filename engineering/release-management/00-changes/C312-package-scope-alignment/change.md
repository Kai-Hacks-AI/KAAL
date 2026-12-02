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
4. A consumer that still names the old package fails visibly (UNKNOWN or FAIL, never a silent resolve to something else).
5. The npm name is checked for availability under the scope by reading, not by publishing.

## Order
Independent of each other. Each owner's PLAN, DO and ACT in its own collector, then promotion in the Owner's queue. A consumer's reference update lands after the owner's rename is on main, never before, so main never holds a reference to a name that does not exist. Release reports the state of both renames; it does not hold either.

## Out of scope
Other unscoped packages on main (`kaal-architecture`, `kaal-backlog`, `kaal-engineer-skill`, `kaal-graph`, `kaal-review`) are not part of this authorization; Release notes them for the Owner and changes nothing. No publication, tag, ruleset, WIRE or private-flag change.

## Cases (drafts, RED today)
- T2100: no file in the tree names `kaal-core` or `kaal-testing` as a package outside the renamed owner's history notes. Red today.
- T2101: each renamed package's manifest name equals `@kaihacksai/<dir>` and `private` is unchanged.
- T2102: a consumer fixture naming the old package fails with a stated cause.
Ids provisional (Core assigns Case ids at the DO).

## Not in this Change
No rename, no consumer update, no publication, no WIRE.
