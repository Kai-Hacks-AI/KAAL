# ACT - GUIDES CHG6, GUIDES adopts SHARES' verify result

This retrospective closes CHG6 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4348](https://github.com/Kai-Hacks-AI/KAAL/pull/4348) and the DO [#4353](https://github.com/Kai-Hacks-AI/KAAL/pull/4353). Nothing is published and nothing is claimed about main before the joint promotion with SHARES CHG4. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

The Change stayed small because SHARES owns the contract question: GUIDES only changed how it asks. Dropping the block on SHARES once the Owner ruled "promote together" removed a circle (the DO had to land before SHARES' promotion, and the block could only be met after it) without relaxing the rule that supplier work counts only once on main. The CPO's two earlier corrections, bind evidence to a commit and do not trust a green report alone, were already in the CHG5 PLAN, so this one needed no second round.

## Learned

A pointer to a command in a Case comment can outlive the command, and the first signal is a Case that reads "unknown command", not a review. A `file:` dependency kept in a lock needs its lock integrity and `bin` path updated by hand; a plain `npm install` left the old copy in place. A `git grep` run from a package folder must use `:(top)` to reach a sibling package. The consumer, not SHARES, now does the reading: the helper passes the last stdout line on standard input.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| TC16 (CHG4 BLK1, "CHG3 is delivered") | UNKNOWN | The CI job passes only kaal-shares' Observer report, so TC7 has no observation. Locally it needs a report that holds TC7. Not GREEN, not RED. |
| TC11 (CHG3 BLK1, "SHARES is delivered") | UNKNOWN | It reads a supplied Observer report for two SHARES Cases and none is supplied in this run. It is also tied to the old `check` generation of SHARES. |
| Joint integration of SHARES CHG4 and GUIDES CHG6 | UNKNOWN | The Cases ran against the tarball built from SHARES' DO head, not on one base with it merged. It is a gate of the joint promotion. |
| The supplier tarball matches SHARES' head at promotion | UNKNOWN | If SHARES' DO head moves, the tarball and digests are rebuilt. |
| WIRE for the GUIDES CI job to observe its own Cases | UNKNOWN | A separate Engineering Change that needs the Owner's go. It is a gate of the promotion. |

18 Cases pass; the two block Cases above are UNKNOWN, not GREEN.

## Longed For

The joint promotion of SHARES CHG4 and GUIDES CHG6 as one step, and then CHG5 (TypeScript), whose DO needs CHG4 on main (done) and the CHG6 move first.
