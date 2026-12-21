---
id: REQ37
guid: 877c1fbf-15b8-46ca-a5b9-6c456b1b264f
---

# REQ37 - A staged release declares the publisher identity it expects, and Confirm never passes without comparing it

A release staged on a registry runs under an authorization that declares its trusted publisher with four parts: `provider`, `repository`, `workflow` and `ref`. Each part is non-empty text, and `provider` must be an entry of Confirm's correspondence table (REQ29). Ship refuses any other authorization with FAIL before npm is asked, and the refusal names every part that is missing or not usable. A delivery to a local destination has no trusted publisher and is not covered.

Confirm of a Ship receipt compares those four parts as REQ29 states. A part the authorization does not declare is UNKNOWN and named, never agreement and never PASS. This holds for an authorization that declares no trusted publisher at all and for a receipt Ship wrote before this requirement existed. A manual first publication, confirmed from its Pack receipt, stays under REQ29 alone.

PACKAGES does not decide which repository, workflow or ref is the right one. The authorization declares them, and the publisher the provenance states must correspond to the declaration. Authenticity stays with the verifier the caller supplies (REQ29).
