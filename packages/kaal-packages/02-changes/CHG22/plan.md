# PLAN - CHG22, retire the Cases and the receipt format that nothing needs

## Intent

Kai (12-08) picked the PACKAGES clean-up sequence, step 1: deletion only, nothing migrated. Two things in PACKAGES are dead weight. Fourteen change Case files of finished Changes still run, although a requirement Case, or TESTS, already holds what they check. And Pack still accepts a Pick receipt in a format that nothing issues: PACKAGES is private and Pick has issued `dist` receipts. Neither blocks HOSTS, SHARES or GUIDES rc.0, and neither is touched by them; Pick and Pack stay as they are for rc.0 builds.

This PLAN is deliberately small. I measured what it saves: about 125 s of the 1,629 s serial run (the five duplicate Cases), not the 12 minutes I first estimated. The Cases that carry the time are not duplicates (see "Not retired").

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-finished-change-cases.md) | 14 Case files of closed Changes still run: 5 that a requirement Case repeats, 4 PACKAGES-local copies of checks TESTS owns, 5 readers of other packages' Observer reports. | They are gone, and the requirement Cases that hold the behaviour stay. |
| [GAP2](gaps/GAP2-legacy-receipt-refused.md) | Pack accepts a Pick receipt with no `layout` and a sibling `content/` directory. | Pack refuses it and names the reason. REQ6 is rewritten to say so. |

Change Cases: [TC51](gaps/GAP1-finished-change-cases.case.test.mjs) and [TC52](gaps/GAP2-legacy-receipt-refused.case.test.mjs). The target Case [T7](../../11-requirements/T7-legacy-receipt.test.mjs) (TC7, REQ6) now expects the refusal. All are executable and RED until the DO. REQ8 gets one sentence and REQ6 is rewritten; no other requirement and no other Case change.

## What GAP1 retires, and why each is safe

Each pair was compared by assertion, not by title.

| Retired Case | What holds the behaviour |
| --- | --- |
| `CHG18/gaps/GAP1-skill-only-typescript` (TC37) | [T13](../../11-requirements/T13-skill-only-build.test.mjs) (TC38): the two tests are word for word the same. |
| `C6/gaps/G1-node-typings-not-supplied` (TC19) | [T10](../../11-requirements/T10-node-typings-supplied.test.mjs) (TC10) asserts the same `receipt.build.typings`. |
| `C7/gaps/G1-skill-files-not-carried` (TC12) and `G2-skill-evals-refused` (TC13) | [TC11](../../11-requirements/TC11-skill-carried-into-dist.test.mjs) lists every Skill file, `evals/` included, in the receipt and the tarball. |
| `C9/gaps/G1-identity-not-reported` (TC21) | [TC20](../../11-requirements/TC20-package-identity.test.mjs) asserts that the identity survives Pack. |
| `C4/gaps/G1` to `G4` (TC14 to TC17) | TESTS owns the Case standard: REQ8 and [TC9](../../11-requirements/T9-case-standard-conformance.md) read the TESTS conformance report. These four are PACKAGES-local copies. |
| `C4/blocks/B1`, `C8/blocks/BLK1`, `C10/blocks/BLK1` to `BLK3` (TC18, TC26, TC24, TC25, TC27) | Block Cases of closed Changes that read other packages' Observer reports and skip when there is none. The blocks are resolved. |

The gap and block documents (`*.md`) stay as the record of each Change. Only the Case files go.

## Not retired, on purpose

`C8/gaps/G1` and `G2` (Ship and Confirm), `C10/gaps/GAP1` and `GAP2` (Confirm with observations, `bind`), `C13`, `C14` and the two `CHG19` Cases are not duplicates. For example TC22 asserts the SHARES exit codes (FAIL against UNKNOWN), a mismatched authorization and an artifact modified after Pack, which [T4](../../11-requirements/T4-ship-gate.test.mjs) does not, and TC23 names a wrong version, integrity and dist-tag separately and reads an unreachable destination as UNKNOWN, which [T5](../../11-requirements/T5-confirm-delivery.test.mjs) does not. They carry about 1,000 s of the run. Deleting them would lose coverage. Their behaviour is promoted into requirement Cases in the next steps (the test shape, then Confirm), and they go then.

## Scope

PLAN only. The DO deletes the 14 Case files, removes the `legacy` branch and the `content/` path from `pack.mjs`, and changes REQ6 and REQ8 as above. It changes nothing in Pick, in the declared build or in what a current receipt carries, and it keeps Pack working for every `dist` receipt, so the rc.0 builds of HOSTS, SHARES and GUIDES are unaffected. Evidence for the DO: the whole suite on Node 24 before and after, with the Case count and the time. No publication, WIRE, permission or ruleset change.
