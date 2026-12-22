---
id: REQ37
guid: 877c1fbf-15b8-46ca-a5b9-6c456b1b264f
---

# REQ37 - A staged release declares the publisher identity it expects, and Confirm never passes without comparing it

A release staged on a registry runs under an authorization that declares its trusted publisher with four parts: `provider`, `repository`, `workflow` and `ref`. Each part is meaningful text: a string that is not empty and not only whitespace. `provider` must be one of the correspondence table's own entries (REQ29), the canonical key such as `github-actions`, with no alias. A name every object inherits, such as `constructor` or `toString`, is not an entry. Ship refuses any other authorization with FAIL before npm is asked, and the refusal names every part that is missing or not usable. A delivery to a local destination has no trusted publisher and is not covered.

Confirm of a Ship receipt compares those four parts as REQ29 states. A part the authorization does not declare, or declares as anything but meaningful text, is UNKNOWN and named. So is a `trustedPublisher` that is not a description: text, a number, a list or null. It is never compared, never agreement and never PASS. Missing evidence stays UNKNOWN, and contradicting evidence stays FAIL. A provider that is not one of the table's own entries never selects a table entry, so Confirm can neither pass on it nor fail to answer. This holds in three cases: for an authorization that declares no trusted publisher at all, for a receipt Ship wrote before this requirement existed, and when no authorization is given. In the last case the binding of the receipt to its authorization is UNKNOWN as well. A manual first publication, confirmed from its Pack receipt, stays under REQ29 alone.

PACKAGES does not decide which repository, workflow or ref is the right one. The authorization declares them, and the publisher the provenance states must correspond to the declaration. Authenticity stays with the verifier the caller supplies (REQ29).
