---
id: GAP2
guid: a561eeef-b8df-44d4-ab24-d92e978e2176
---

# GAP2 - the flags decide which lanes run

**Current (main):** no lane exists.

**Target:** the `if:` of each lane job, evaluated for the values of `KAAL_HOSTS_LANES` unset, `proto`, `proto,latest`, `latest` and `next`, runs `proto` when unset, `proto` or `proto,latest`; runs `latest` only when it is named; and no lane is ever run by anything but the flag. A lane that is off is not omitted from the summary (GAP3).
