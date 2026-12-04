---
id: RV1
guid: 2de30c10-d35e-458e-865c-0668008264c4
status: observed
---

# RV1 - break cycles through contracts

An observed learning, not a standard. It carries no requirement, no Case and no rule. Whether it becomes any of those is a separate product decision.

## What happened

kaal-plans and kaal-changes each stated the other as a need. kaal-plans needed a published Change-container reference (its B2), and kaal-changes needed a published planning-content reference (its B2). Both PLANs said no DO may start until all blocks clear, so read literally neither reference could be produced. The two capabilities did not need each other's complete implementation. Each needed only the other's contract, and each owns its own contract.

## What was learned

A minimal foundational contract can break a circular dependency without coupling a capability to a complete capability. Deliver the contract first, narrowly scoped, and verify the full blocked Change afterwards against the other's delivered contract. This orders delivery and transfers no ownership.

## Evidence

- [#3816](https://github.com/Kai-Hacks-AI/KAAL/pull/3816): the small Change C2 delivers only the change-container reference (`declares: [change-container]`), with no planning content and nothing else from rc0. The C1 DO stays blocked.
- The block map: C1 blocks B1 to B4 mapped to their owning capabilities and PRs, which showed B2 of kaal-changes and B2 of kaal-plans as one cycle ([#3815](https://github.com/Kai-Hacks-AI/KAAL/pull/3815), [#3810](https://github.com/Kai-Hacks-AI/KAAL/pull/3810)).
