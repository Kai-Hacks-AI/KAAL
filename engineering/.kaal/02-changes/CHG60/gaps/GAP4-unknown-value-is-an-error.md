---
id: GAP4
guid: a1c32243-5d42-4708-9ab5-2070644f01d9
---

# GAP4 - an unreadable switch is an error, never a silent default

**Current (main):** nothing reads a switch.

**Target:** a switch file that names `collector-names` with any value other than `exact` or `off` is `route: ERROR (collector-names: <value> is neither exact nor off) → skill kaal-releases` (exit 1), and the rule is not applied silently either way. A switch file that cannot be read is `route: ERROR` too. Only a missing file or a missing key means off.

A declaration only: no status and no Test Case pointer.
