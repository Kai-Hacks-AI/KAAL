---
id: GAP1
guid: 77aa4245-ea0b-42c4-8352-282f978980ff
targets: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# GAP1 - the bundled HOSTS predates the provenance source

**Current.** PACKAGES bundles `vendor/kaihacksai-kaal-hosts-0.0.1-rc.2.tgz`. It was built from HOSTS at `2176ac7ac953b7e364ae67b907045e1d2357fae4`, which is before HOSTS CHG28. `14-operations/hosts-dependency.md` records that commit and the integrities, but not the tree of `packages/kaal-hosts`. It does not say whether bundling the declared version implies a release.

**Target.** The bundle is built from one explicitly identified source commit, `002888f78f58e2c7301bee58a43790a67cf98b86`, which carries HOSTS CHG28, CHG29 and CHG30. The tree of `packages/kaal-hosts` there is `5affad432568ec2bffe17c72c76258183fa6e934`. The bundle is made with PACKAGES' own Pick and Pack. `hosts-dependency.md` records:
- the source commit and the tree;
- the tarball integrity and the content integrity, which match the lock and the vendored tarball;
- that the bundle can be rebuilt from a Git archive of the commit, and that Pick gives the same content integrity.

The version stays the declared `0.0.1-rc.2`. The record says that bundling it does not release `0.0.1-rc.2` and does not select the rc.2 release candidate.

Origin: Engineering CHG43's ACT and the CPO's dependency order on #5226 (2026-12-21). A declaration only: no status and no Case pointer.
