---
id: BLK1
guid: f28e3727-f7bc-4f07-bc3b-3113b3dc7258
---

# BLK1 - Release tags created only by the Publisher

**Need:** For each version PACKAGES ships by automation, a release tag `@kaihacksai/<name>@<version>` is created only by the Publisher, one authorized actor. This is the creation half of the protection and says nothing about moving or deleting a tag, which is BLK3. The live rulesets protect only `trial-*@*`.

**From:** Engineering, as the consumer that owns its repository rulesets
