---
id: REQ1
guid: c5a4808e-baf6-47ce-91ee-791f5d191749
---

# REQ1 - Install and discover a packaged Skill

Given a Skill shipped by an installed npm package, BOOTS deploys it to the consumer's chosen directory and adds a relative link in the consumer's chosen agent instructions. Repeating installation of the same Skill preserves one discovery entry.

[T1](test-cases/T1-install-and-discover.test.mjs) verifies installation, discovery, execution and repeatability with a fixture package that has no installer.
