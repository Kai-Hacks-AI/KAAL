---
id: G6
guid: d794115c-bc46-4974-9d43-4241ae858dda
targets: [56e9fe19-7da5-4780-9e72-b712ad7ca1d3]
---

# G6 - P1 to P3 cannot score a consumer

**Current:** P1 to P3 assert that kaal-plans' own reference exists, so they are RED on any package pointed at by `KAAL_PLANS_TARGET`.

**Target:** P1 to P3 score the package they are pointed at; only P5 and P6 check the own reference.

A declaration only: no status and no Case pointer. It is open while a target Case for its targets is RED, plus any change Case that verifies it.
