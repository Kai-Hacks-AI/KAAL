---
id: GAP3
guid: 7f7bb79e-23a3-4600-a9ca-31758fe93e84
targets: [c3e0ade8-1c80-42dd-bb59-a79c0a9dcd84]
---

# GAP3 - A delivery leaves a durable Ship receipt

**Current:** After Ship nothing but the command's output says what was shipped.

**Target:** `ship ... --receipt <file>` writes one JSON file that names the package, version, tarball and its integrity, the package identity of the Pack receipt, the registry and dist-tag, the digest of the authorization it ran under, the `firstPublication` and `sourceRevision` the authorization declares (copied as given, never inferred), and the whole answer HOSTS gave (outcome, npm version, exit code, tag, stage id and the raw output, a refusal included), with Ship's own sha512 of the tarball, which npm's log masks. The receipt is written as soon as npm has answered, the answer of a refusal included, and before anything else. A delivery refused by a gate before npm was asked writes none. It is never overwritten. It carries no clock and decides no release rule. The caller chooses where it is written. The receipt does not depend on Confirm: it is complete by itself, a Confirm that fails, is UNKNOWN, is interrupted or never runs does not change or remove it, and the Confirm result names the receipt and the authorization it judged by digest, so the three stay traceable (`detail.trace`). `confirm` given the receipt and the authorization reports any disagreement between them as FAIL.

A declaration only: no status and no Case pointer.
