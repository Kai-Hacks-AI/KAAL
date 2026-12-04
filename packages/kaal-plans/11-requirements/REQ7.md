---
id: REQ7
guid: 56e9fe19-7da5-4780-9e72-b712ad7ca1d3
---

The conformance Cases P1 to P3 score the package they are pointed at (`KAAL_PLANS_TARGET`) and assert nothing about the existence of kaal-plans' own reference. That assertion belongs to P5 and P6 alone. This is distinct from the readiness verdict of an empty plan (REQ8, P8), which says UNKNOWN: the conformance checks score what exists, the verdict judges whether the plan can be called ready.

**Verified by:** P7 on a conforming package, which P1 to P3 accept, and on the imports of P1 to P3.
