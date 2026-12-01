# C261 change

## Reason

Engineering's control engineering/C70 (a ratchet) fails any source that runs `git` itself and drives its list to zero. `scripts/registry.mjs` of this package is on that list. Controls must stay dependency-free, so the file does not move behind hosting: its library `lib/registry.mjs` (`registryAt`) already takes `{path, text}` files injected, and the shim only adds a Git read and a command line that nothing in this package uses. C160 (N8) left it as a deprecated shim "until its callers read through hosting".

## PLAN

1. Record the Requirement F263 (serving I7, as N8 does) and the Case T2026 (plain `.test.mjs`, RED now): no file under `skills/kaal-controls/scripts` imports `child_process` or names `git`'s command line (`execFileSync`, `spawn`, `exec`), no `!` exclusion in `package.json` `files` names a script, and `scripts/registry.mjs` is absent while `scripts/lib/registry.mjs` still exports `registryAt`. It does not forbid the shim lines T1710 already allows for other shims: T1710 keeps working with an empty list.
2. `planned-red.json` lists T2026 (reference `controls/C261`); `test/plan-register.json` mirrors it until C220's DO removes the lane.

## DO

Authorized by this PLAN once approved, in the collector `kaal/controls/ratchet-red`: delete `scripts/registry.mjs` and the `!skills/kaal-controls/scripts/registry.mjs` line of `package.json`. The entry leaves `planned-red.json` and the mirror when T2026 turns GREEN. The DO waits until Engineering's `registry-run.mjs` imports `scripts/lib/registry.mjs` on the same collector line or on main. Evidence in `change.md`: the package lane GREEN and the diff holding the two deletions and Change files. Engineering then takes the package off C70's list.

## Not here

- Any change to `lib/registry.mjs` or to the registry's behaviour.
- A replacement command line: whoever needs the registry from a Git ref reads the files through hosting and calls `registryAt`.
- Any WIRE, flag, ruleset, promotion or publish.
