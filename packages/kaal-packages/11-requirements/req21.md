---
id: REQ21
guid: ce9dcbfb-3569-4bcb-8742-d3c3fd5d07fc
---

# REQ21 - Every package ships a self-check that the consumer invokes

Every package, including a library with no command, ships an executable self-check that a consumer invokes when the consumer chooses. It is made of Test Cases that already exist and are sufficient to demonstrate the intent the package delivers on main. A Case is a development Case or a delivered-product Case: only the delivered-product Cases are selected, and the package declares the selection in its manifest (`kaal.selfCheck`, the source paths of the Cases and the shipped location, inside the Skill when the package has a single Skill). Pick copies the selected Cases and reuses their criteria, so no logic is duplicated. The self-check runs on the standard Node test machinery against the actual installed artifact, independent of the source tree and without a KAAL TESTS runtime dependency. A capability that is explicitly deferred is not a failure of delivered intent and is not part of the self-check. The self-check is operational and is distinct from the source and distribution conformance suites.
