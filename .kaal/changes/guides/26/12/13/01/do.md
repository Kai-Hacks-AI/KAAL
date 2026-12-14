# DO - GUIDES release readiness record (CHG23)

PLAN [#5058](https://github.com/Kai-Hacks-AI/KAAL/pull/5058) is merged on the collector `kaal/guides/release-readiness` (CPO-approved). This DO adds `14-operations/release-readiness.md`, the record REQ17 asks for. It publishes nothing, wires nothing, runs nothing and changes no product code.

## What changed

- `14-operations/release-readiness.md`: eight named rows. Three observed (content on main, SHARES from npmjs, the private flag), five decisions (RH2 acceptance, the accepted red tests, Pick and Pack, Engineering's answer, the first publish).

## Verified

- TC84 (4 tests) was RED on the PLAN (the record did not exist) and is GREEN on this DO: every required item is present by name with state, condition and kind; the observed rows agree with their sources (the private flag with `package.json`, SHARES with `package-lock.json` resolving from the registry and no `file:` dependency, the content with the retired CHG22 and the permanent TC83); every decision row carries a link or `#N` reference.
- **Correction after the CPO review of this DO** (PLAN amendment 1, #5070, approved): the first version of TC84 checked that the underlying evidence exists, not that the record's own state text agrees with it, and this text had said it compared them. TC84 now does: the SHARES row names the exact version the lock resolves and says registry, the content row names CHG19 and CHG22, and CHG19's RH2 definition and CHG22's retirement and TC83 are on main. The Case change is its own commit, ahead of any record change.
- **RED to GREEN, honestly:** the record as written already agreed with its sources, so the amended TC84 is GREEN against it (4 of 4) and the record needed no correction. The assertions are shown to bite by mutating the record: a stale SHARES version with no registry mention, and a content row that drops CHG22, each turn the observed-rows test RED (3 of 4 pass), and the original record turns it GREEN again.
- A decision row's reference shows the decision is recorded, not that it is valid; the record says so in its header.

## Not this Change

Removing `private`, the Release object, Pick, Pack, any WIRE or publication. `verify kaal-guides` stays red by design.
