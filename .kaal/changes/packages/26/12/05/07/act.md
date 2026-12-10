# ACT - A bundled KAAL library keeps PACKAGES standalone and its manifest valid (CHG13)

This retrospective covers the PLAN [#4093](https://github.com/Kai-Hacks-AI/KAAL/pull/4093) and the DO [#4100](https://github.com/Kai-Hacks-AI/KAAL/pull/4100) on the collector `kaal/engineering/kaal-packages-c13`.

## Liked

The defect was found by running the whole PACKAGES suite for the CHG12 Pick fix, and it was already RED on main: TC6 (NFR1, standalone installation). The route stayed small. A narrow PLAN first narrowed TC6 ("no KAAL dependency outside the bundle") and added TC30 (the installed tool is valid for `npm ls`, and every KAAL dependency is named by a plain version, bundled and installed inside the package). Both were RED for the right reason before the DO. The DO is two lines: the manifest names the bundled SHARES by `0.0.1-rc.0`, and the lockfile still resolves it to the vendored tarball. `npm ci` works offline, and TC6 and TC30 are GREEN.

## Learned

- A `file:` spec is right for development and wrong for a published manifest. The manifest should name the library by its version, and the lockfile should carry where it comes from.
- NFR1 holds in spirit for a bundled library: it is part of the one installed package, and nothing else has to be installed. The Case needed to say so, so the PLAN narrowed it first and did not weaken it inside the DO.
- Whole-suite evidence caught what the Cases of one Change could not. The CHG12 lesson stands: run the whole suite when a DO changes dependencies.
- The DO could not be GREEN on c13 alone, because c13 was cut from main before the CHG12 fix. A freshness SYNC after the c12 promotion made it green. A collector cut before a known fix needs that SYNC.

## Lacked

The pattern document `14-operations/shares-dependency.md` still describes the `file:` spec. It should say that the manifest names the version and the lockfile resolves the tarball. The common SHARES consumption pattern that the CPO asked to propose once proven needs that update, and a Change of its own.

## Longed For

The promotion of c13 so that the installed PACKAGES is valid on main, and the npmjs dependency on SHARES when it publishes, replacing the bundle.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
