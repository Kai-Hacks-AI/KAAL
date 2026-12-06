---
id: GAP1
guid: 3178596c-6cd2-4cd6-b45f-517c799cc804
targets: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# GAP1 - Confirm verifies what a destination holds

**Current:** Confirm reads a local destination directory. It cannot verify what any other destination holds, so nothing can independently verify a manual rc.0 on npmjs, and nothing can verify a package that is delivered to several destinations.

**Target:** Confirm compares the Pack receipt with a **destination observation** per destination: a document that states which destination was observed and what it holds for the package, in a form that does not depend on the destination (the observation shape is owned by PACKAGES and produced by whoever can read the destination, such as HOSTS for npmjs; Confirm never talks to a destination itself). It compares the version, the integrity and the channel (a dist-tag is the channel of a registry) with the receipt. The result follows the SHARES contract exactly as for a local destination: confirmed, or unconfirmed naming a wrong version, a wrong integrity and a wrong channel separately, each an observed discrepancy, per destination. An observation that is missing, unreadable or malformed, names another package, or leaves a field it cannot know empty is unavailable evidence and UNKNOWN, never confirmed. The **expected destinations come from the consumer policy** (`destinations`, the ids the delivery was meant to reach), never from the observations supplied: an observation cannot make itself expected. Every expected destination must have an observation, and one without is unavailable evidence, UNKNOWN, never PASS, so omitting a destination cannot turn a confirmation green. An observation of a destination the policy does not list does not count towards any expected one. With several destinations the result is the worst of them (FAIL over UNKNOWN over PASS) and every expected destination is reported on its own.

A declaration only: no status and no Case pointer.
