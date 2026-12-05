---
id: GAP3
guid: 7ba1a672-2ebf-44c7-8896-d9d6553c1580
targets: [933bd209-8214-4007-9cf5-9c04b762c35e]
---

# GAP3 - pipeline failures are not masked

**Targets:** REQ3

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, not `guards.json`.

**Target:** A failure upstream in a pipeline cannot be masked: a safeguard that is a pipeline fails when any stage fails, whatever the last stage returns.