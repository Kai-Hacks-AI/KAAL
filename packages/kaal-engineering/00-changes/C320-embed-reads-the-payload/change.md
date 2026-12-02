# C320 change

Asked by the CPO on #3279 (2 Dec): establish the minimum compatibility changes for an independently deliverable Core C51, without breaking Engineering's acceptance. Core's facts, read from `kaal/core/exchange` (head 6c8da82f): `payload/core/KAAL-Extension.md` becomes `KAAL-Exchange.md`; the node type `KAAL Extension` becomes `KAAL Exchange`; `foundation()` member `extension` becomes `exchange`; the CLI kind word `extension` becomes `exchange`; `registerExtension` becomes `registerExchange`; the catalog field `extensions` becomes `exchanges`; the Engine directory `extensions/` becomes `exchanges/`; foundational ids change; `installation.kaal.json` and `verify.json` change. No old name remains: no alias, no second spelling.

## The design (RIGID)

Enforce the intent: the packed Core embeds, installs as an Engine and registers its kinds. Discover everything else.

1. **One pure module**, `engineering/acceptance/lib/payload-discovery.mjs`, over plain data (the packed file list, the payload's Node files as text, the installation record): it answers `{ files, definitions, kinds, types }`, where `files` is the sorted list of the payload files, `definitions` the Definition files found under `payload/core/`, `kinds` the kind words the package itself declares (read from the CLI's own usage text or the installation record, never typed here), and `types` the node type names read from the Node files. Anything it cannot read is `{ unknown: <cause> }`, never a default and never an empty list.
2. **`embed.test.mjs` uses it** and no longer names a Definition file, a type name, a kind word, a `foundation()` member, a catalog field or a pinned id. Its assertions state the intent: every Definition found is packed; every Node file carries its declared type; each kind the package declares can be registered and listed; the Engine contains exactly the payload files discovered. The number of nodes admitted is read from the payload and not typed.
3. **Where the expected list of the tarball comes from.** A list that the test derives from the same dry run would compare the package with itself. So the expectation is Core's own sources: the payload directory of `packages/kaal-core` plus the `files` declaration of its `package.json`, discovered, and the tarball is compared with that. This reconciles with C49 (`tarball-list.json`, on collector `kaal/engineering/tarball-list`, not on main): where C49 lands, its tool `--write` stays the way a reviewed list is produced, and this Change does not duplicate it; an open question for the CPO below.

## Design questions, with recommendations

1. **C49 and this Change.** Recommend this Change lands first on its own collector and C49's list then becomes the discovered list's snapshot, or C49 is superseded by this discovery. The CPO decides; no code depends on it.
2. **Hosting's Node.** Out of scope: the Case that reads Hosting's Node against Core's Capability Definition (T1888) moves to its own Change (engineering/C321), gated only by Hosting's C219.

## What this Change pins (Cases, `.red.mjs`, one per commit)

- T2232: the discovery over the current payload and over a renamed fixture payload (Exchange for Extension, `exchanges/` for `extensions/`) answers the Definitions, kinds and types of each, with no name typed in the module.
- T2233: anything unreadable (no payload list, a Node without a type, an installation record that does not parse) is `{ unknown }`, never an empty answer and never a pass.
- T2234: `embed.test.mjs` names no Definition file, type name, kind word, `foundation()` member or catalog field of Core's payload.

## Not in this Change

Any change to Core's payload, API or Definitions; the redelivery of `engineering/core` (C56, after Core C51 is on main); T1888 (C321); a WIRE; a workflow; a release.
