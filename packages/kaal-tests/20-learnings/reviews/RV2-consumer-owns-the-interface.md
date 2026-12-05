---
id: RV2
guid: ed8ef31e-dd36-446f-a32f-9b78642b2bf2
status: observed
---

# RV2 - The consumer owns the interface

An observed learning, not a standard. It carries no requirement, Case or rule.

## What happened

While PLANS planned its use of an observation report ([#3810](https://github.com/Kai-Hacks-AI/KAAL/pull/3810)), it stated the Observer interface it needs, instead of waiting for TESTS to define one for it. The CPO accepted that: PLANS defines the Observer interface it needs.

## The learning

The consumer defines its need as an interface. The supplier keeps ownership of its implementation and its public contract, and decides how to meet the need. Neither owns the other's side, so the supplier needs no dependency on the consumer, and a consumer may change its need without the supplier changing.

## Evidence

- The PLANS PLAN [#3810](https://github.com/Kai-Hacks-AI/KAAL/pull/3810), where PLANS states the Observer interface it needs.
- The CPO decision on the TESTS learnings: "Yes, as a learning."

Whether this becomes a requirement, a control or a new Change is a separate product decision.
