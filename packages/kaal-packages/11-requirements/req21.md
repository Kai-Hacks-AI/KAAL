---
id: REQ21
guid: ce9dcbfb-3569-4bcb-8742-d3c3fd5d07fc
---

# REQ21 - PACKAGES carries the self-check a Skill requires

Kai (12-07) separated three layers of testing. (1) A package tests its own scope: the package requirement, which the PACKAGES standard owns. (2) A package tests what it ships, so that what is deployed can be tested independently of the machinery that led to it: the self-check, a Skill requirement. (3) A package has Cases that test what it produces in its target context: the target check, a Skill requirement. GUIDES owns the Skill requirements (LASER); PACKAGES does not define what a self-check or a target check is.

PACKAGES owns the mechanism that carries the self-check. Every package, a library with no command included, declares in its manifest which of its existing Test Cases are delivered-product Cases (`kaal.selfCheck`: the source paths of the Cases and the shipped location, inside the Skill when the package has a single Skill). Pick copies exactly those Cases, with the files they read beside them, to the location, adds the location to what ships and ships no development-only test. The shipped Cases keep their `verifies` metadata and need nothing but Node and the installed package, so the Skill's own `verify self` can run them with the standard `node --test` against the installed artifact, independent of the source tree and without a KAAL TESTS runtime dependency. A consumer that wants TESTS concepts composes them over the same Cases. The conformance suites check that the self-check is declared and ships (`self-check-shipped`); running it is operational and separate from them.

Until GUIDES states the Skill requirement, REQ21 names it as an open dependency and PACKAGES neither defines nor narrows it. A capability that is explicitly deferred is not a failure of delivered intent and is not part of the self-check.
