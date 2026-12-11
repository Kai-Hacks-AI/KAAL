# ACT - kaal-releases CHG9: a release is an object, and `next` names the legal next versions

This retrospective covers [CHG9](../../../../../../../packages/kaal-releases/02-changes/CHG9/plan.md): the PLAN [#4796](https://github.com/Kai-Hacks-AI/KAAL/pull/4796) and the DO [#4806](https://github.com/Kai-Hacks-AI/KAAL/pull/4806), both on main. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

The CPO's two PLAN corrections (the verb is `next`, not an owned kind; each capability declares its own package version) kept the vocabulary clean before any code existed. The DO review then made `next` stricter: it answers only from a complete readable inventory, never from partial history.

## Learned

- A command that derives from files must treat enumeration failures as evidence, not as absence: swallowing a read error turned an unreadable folder into a confident PASS. The first draft did exactly that.
- A permission Case is skipped when run as root, so its paths were also run by hand as a non-root user; the symlink Case is the one that runs everywhere.
- Moving identity out of the path touched an older Case (CHG2, TC3) that asserted the id equals the path. A correction on touch (it asserts the version) kept it small.
- `release.md` identity (`REL<n>`, `kind`, guid) and version are separate fields now, so the path may change without changing the release.

## Lacked

- **Follow-up (CPO, recorded for later work):** the inventory root `02-releases` itself being a symlink. The walk reports symlinks below the root, but the root is read as given, so a symlinked root is followed or reported by the platform's behavior and not by a stated rule. A later Change should state it (most likely UNKNOWN, as with route configs) and add the Case.
- `list [kind]` (for example `list release`) and the closure check are still not built; they wait until Change pointers exist and a tag list is passed in.
- The CHG5 DO is still parked, and its Case "a release id that differs from its folder is UNKNOWN" assumes the old id-equals-path rule and needs a rewrite when it is unparked.
- The CHG9 debt marker in the approved `plan.md` still names TC17 and TC18, now GREEN; it dies with the Change.

## Longed For

A shared reader of the release records, so `composition`, `next` and a later `list release` do not each walk and parse them.

## Closed

CHG9 is closed. No WIRE, ruleset, tag, version stamp or publication was done or implied.
