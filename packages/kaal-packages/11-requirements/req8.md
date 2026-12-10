---
id: REQ8
guid: 6ef75799-2098-4c39-8576-57a237286e62
---

# REQ8 - Case standard

Every Case of PACKAGES declares `verifies` and nothing else. It executes no other Case and reads no other Case's output. Every requirement, gap and block carries an `id` and a `guid` and lists no Case. TESTS computes which Cases verify a target. Every Case sits beside the target it verifies. A requirement Case tests the What only through the package's public interface and never through internals, so it stays stable when the architecture changes. A Case of a closed Change is removed once a requirement Case holds what the Change delivered, and a rule another capability owns, such as the Case standard, is not kept here.
