---
id: RT1
guid: c956686e-0dff-43be-94fe-19157ca515bc
---

# RT1 - CI judged a package on what the runner lacked, and on a failed install (CHG5, 12-06)

**What happened.** `KAAL tests - verify packages` installed only the root. `packages/kaal-packages` and `kaal-tests` bundle dependencies, so PACKAGES TC22 came out RED and TC23, TC18, TC26 UNKNOWN for the runner's gap, not the package's (GAP1, CHG5 #4129). Review then showed the same flaw one level down: when `npm ci` fails, the old step only logged it and still ran verify, so a failed install would again read as product evidence (GAP2, amendment #4132).

**Where it is caught (lane, family).** Station **10 integrating**, family **KAAL tests**: the PR check installs each package's own locked dependencies, and a package whose install failed is UNKNOWN. The judging step (`tests-gate.mjs`, family **KAAL controls**) fails UNKNOWN and ignores any report beside an install failure. The same rule holds at **20 testing** (all packages) when that check exists.

**Owner.** Engineering owns verification prerequisites and orchestration (install, ordering, what a failed prerequisite means for the verdict); the package owns what its Cases say. Continue CHG5.

**Cases.** TC10 (installs before verify), TC12 (negative: failed install is UNKNOWN, other packages stay judged).

**Open.** Cases that stay UNKNOWN because a supplier's Observer report is not passed in (PACKAGES TC18, TC26) are a composition gap, not an install gap; its own Change.
