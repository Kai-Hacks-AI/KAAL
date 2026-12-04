---
id: C3
guid: de0fb5e6-ba16-4ec7-bac7-5043cc3fba7d
---

# PLAN - kaal-changes: an invented Change folder is never GREEN, and no Change is UNKNOWN

## Why

The eval baseline (`evals/eval-matrix-report.md`, finding F1) ran K1 to K3 on a package where a bare agent had invented `12-changes/CHG1-sort-widgets.md`, with no `02-changes/C1`, no gaps, no blocks and no change Case. K1 to K3 were GREEN. They only read the known folders, so an element placed anywhere else is invisible to them, and a package with no Change at all reads as conformant. That is a false GREEN. It is the same failure TESTS found with incomplete runs: nothing observed must never read as a pass.

## The move

Current truth: K1 reads known folders only; a package with no Change passes. Intended truth: [REQ6](../../11-requirements/REQ6.md). A numbered folder outside the layout that holds files is flagged, and a package where no element is found is reported UNKNOWN, not conformant. The check never invents a verdict.

- [gaps/G5](gaps/G5-invented-folder-reads-green.md) targets REQ6 alone. It is open while the target Case [K5](../../11-requirements/test-cases/K5.test.ts) is RED. K5 is RED at this PLAN: that is the expected RED, and it is the real finding.
- No blocks: this needs nothing from any other capability.

## Status: READY for DO once this PLAN merges

Not blocked. It is not the C1 DO: C1 stays BLOCKED on B1 to B4.

## Decision (Owner): historical Changes are not exempted or migrated in bulk

The cross-package run (`evals/cross-matrix-report.md`, X2) shows K3 failing on every supplier: BOOTS 6, GUIDES 2, HOSTS 3, PACKAGES 40, because their Changes pre-date the id and guid standard. The Owner decided: no blanket exemption and no blanket migration. Each historical Change is assessed individually with its owning capability, and retired where it is no longer useful. K3 keeps reporting the non-conformance, with no silent exemption. New Changes must conform. This PLAN leaves K3 unchanged.

## Out of scope

`package.json` and the Skill text (a separate later Change), F2 and F3 (PLANS), F4 (a target-taking check for the REQ5 reference: a separate finding, a later Change), and C1.
