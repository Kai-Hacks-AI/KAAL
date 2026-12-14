---
id: REQ22
guid: 36720124-54f3-4622-8603-2cecfc25fe57
---

`kaal-plans verify standard <template>` is the verifier of a predefined plan, the way CHANGES verifies a standard Change. PLANS defines no standard plan template yet, so for any named template the command prints one `kaal-shares/result@1` with outcome UNKNOWN (exit 2) and the diagnostic code `NO_VERIFIER` naming the template: a delivery of a standard plan cannot be judged, never PASS. With no template, or with an extra argument, it is ERROR (exit 3, code `USAGE`). When PLANS defines a standard plan, this requirement is amended with its verifier. `help` lists it.

**Verified by:** a Case that runs the command with a named template and with the wrong number of arguments (TC52).
