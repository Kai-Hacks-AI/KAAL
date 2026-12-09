# ACT - HOSTS CHG18: HOSTS abstracts npmjs

This retrospective covers [CHG18](../../../../../../../packages/kaal-hosts/02-changes/CHG18/plan.md): PLAN [#4487](https://github.com/Kai-Hacks-AI/KAAL/pull/4487) (with its amendment 1 for offline pack and the REQ15 renumbering), PLAN amendment 2 [#4510](https://github.com/Kai-Hacks-AI/KAAL/pull/4510) (npmjs as an abstraction beside os and github, `HOSTS_TARGET_NPMJS`) and DO [#4515](https://github.com/Kai-Hacks-AI/KAAL/pull/4515). HOSTS can view what the npm registry holds, fetch a tarball and rehash it, pack offline, and stage a publish with an explicit dist-tag. There is no direct publish and no default tag. HOSTS decides no version, tag or dist-tag.

## Liked

- TC78 to TC80 turned GREEN, and the three-operating-system run proved the loopback registry and the fake npm.
- The CPO findings (a crash on an absent package, no sha1 check, a skip that returned normally) were each fixed with the Case extended first.

## Learned

- npm 10.9.9 runs a package's `prepare` script under `npm pack --ignore-scripts`. HOSTS therefore refuses a folder with a `prepare` script instead of promising something npm does not keep.
- CodeQL found two high alerts (a regular expression and a replace-all); both were removed in the code, not suppressed.
- A requirement id (REQ14) collided with another Change in flight; the PLAN was amended to REQ15 before the DO.

## Lacked

- The npmjs Cases read UNKNOWN in CI until Engineering's workflow line `HOSTS_TARGET_NPMJS: fake` was live (a WIRE with the Owner's go); the DO merged first and its `verify hosts` row was red for that reason only.
- No Case runs a real `npm stage` (needs npm 11.15.0 or newer and a credential); the fake npm follows the documented command only.

## Longed For

- One real staged publication through the workflow, observed with the CHG23 reads and confirmed independently.

## Closed

The Change is closed on main by its DO. This ACT grants no release authorization: no version, tag, staging or publication is given here.
