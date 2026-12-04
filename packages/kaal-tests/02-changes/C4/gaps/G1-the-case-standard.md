---
id: G1
guid: 43ac7976-ad5b-4ced-82ec-8b6b8e443f11
targets: [91258809-8894-4109-98de-364bc589746b]
---

# G1 - the Case standard

**Targets:** REQ13

**Current (main):** Nothing says that a Case executes nothing, and Cases run other Cases and read their output. PLANS' P8 read P3's output to decide UNKNOWN.

**Target:** A scan, `kaal-tests check-test-cases`, flags a Case that executes another Case (`runs-another-case`), a Case that reads another Case's output (`reads-case-output`), and a target that stores a link back to its Case (`stored-reverse-link`), and a Case that does not sit beside its target (`case-not-beside-target`), and a Case whose targets span contexts (`case-spans-contexts`), and a requirement Case that imports the package's source instead of using its public interface (`requirement-case-reaches-source`). The Observer report is the one way results reach a consumer.
