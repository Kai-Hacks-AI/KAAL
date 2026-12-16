# ACT - GUIDES publishable manifest (CHG24)

This closes CHG24 (PLAN [#5090](https://github.com/Kai-Hacks-AI/KAAL/pull/5090), DO [#5096](https://github.com/Kai-Hacks-AI/KAAL/pull/5096), record `.kaal/changes/guides/26/12/13/04/do.md`), CPO-approved at each step. It ran no release Pick or Pack, no demonstration, no tag, no authorization record and no publication.

## Liked

- The manifest and the readiness record changed together, so TC85 and TC87 agree on main: no moment where the record says "set" and the manifest does not.
- The Case first: TC86 was RED on the PLAN (3 of 4 failing) and GREEN on the DO, behind its own PLAN.
- A local read-only Pick reads `ready-to-pack`, `visibility: public`, no findings: readiness evidence only, not release evidence.

## Learned

1. **A change that makes a row of the record false must carry the row**, and that needed the CHG23 promotion and a SYNC first; the ordering, not the edit, was the work.
2. **Publication metadata is part of the delivered artifact**: `package.json` is a delivered file, so removing `private` changes both digests and the RH2 pins no longer describe main. RH2's evidence and pins are history, not a re-pin.
3. **A Requirement references no Test Case** (Owner rule); TC87 declares `verifies` REQ18 instead.

## Lacked

| Observation | Outcome | Evidence still needed |
|---|---|---|
| PACKAGES confirms Pick resolves for publication | pending | PACKAGES' answer on the new manifest at main |
| Release Pick and Pack | not run | the Owner's go; both digests verified at a named main commit `M` |
| Consumer demonstration | not run | the Owner's go; recorded in the readiness record |
| Tag, authorization record, publication | not done | the Owner's own go for each |

## Longed For

Promotion of this collector to main (Promoting). Then the Owner's decisions, one at a time, per the prepared procedure.
