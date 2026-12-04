---
id: C4-B1
guid: 6e88efa7-08ad-4981-8cfc-67e654e4af30
---

# B1 - TESTS reports Case-standard conformance

**Need:** TESTS reports, for one package tree, every Case without `verifies`, every `verifies` guid that resolves to nothing, every stored reverse link, every target without `id` or `guid`, and every requirement, gap and block without a Case.

**Why:** PACKAGES must verify its alignment through the TESTS contract and not through its own script or the eval scan. On `main` TESTS offers only `run <test-file>`. The computed lookup is proposed in [TESTS #3860](https://github.com/Kai-Hacks-AI/KAAL/pull/3860) and is not available.

**Met when:** A released `kaal-tests` reports these findings for a package tree, and the report can be read as an Observer record.

**Blocks:** G1 to G4 in verification. Until then T9 reports UNKNOWN. UNKNOWN is never read as GREEN.
