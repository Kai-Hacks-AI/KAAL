---
id: INT1
guid: 1136e3fd-cb08-42c2-beb2-3d5126c56685
---

# DETECTS owns the concept of a Defect

A Defect is a found fault, recorded so that it can be proven, kept visible and closed by the smallest change. DETECTS supplies the concept (record, ids, known-red list, declared elements, what hotfix work is) and a read-only listing; the consumer owns the instances and the specifics of any ruleset. A Case verifies a Defect (Case, verifies, Defect guid); the Defect never says how it is verified. DETECTS executes nothing and judges nothing: TESTS observes, CONTROLS judges, GUARDS protects.

**Verified by:** review of the package against the training Defects BUG1 (cross-spawn) and BUG2 (minimatch): both can be written in the DETECTS form without a rule of their own, and the hotfixing entry can state its needs from REQ6 alone.
