---
id: G3
guid: f6cde729-33cb-4ea1-ab1c-491941284b6e
case: [1f68c4d1-2b52-4a91-bf67-948429ed5e93, 62a05af8-fab5-4bc7-8d07-3eb497b68690]
---

# G3 - the Skill is neither deployed nor evaluated

**Serves:** INT1

**Current (main):** There is no Skill, so no agent is guided and no behaviour has been observed.

**Target:** The Skill is deployed in a consumer and RH1 shows an agent with the Skill writing planning content that P1 to P3 accept. RH1 records the observed difference from an agent without the Skill, including no difference; it does not require the unguided agent to fail.

**RED Cases:** the change-only [B3](../blocks/B3-deploy-by-installer.test.ts) and [B4](../blocks/B4-eval-method.test.ts) Cases. The RH1 result itself is recorded as a run, not as a Case.

**Blocked by:** B3, B4
