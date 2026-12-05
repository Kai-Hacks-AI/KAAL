---
id: GAP1
guid: 9e5a5d5b-9f4c-411a-8318-704a08613552
targets: [9011d41c-5e54-441a-b9e1-373efdb0f5ac]
---

# GAP1 - Ship gates delivery

**Current:** There is no Ship. Nothing PACKAGES produces reaches a destination through a verified interface.

**Target:** Ship reads the Pack receipt and delivers exactly the artifact Pack verified, without repacking, to one destination and dist-tag, bound to the receipt. Whether the destination holds the package in staging or makes it available at once is the consumer's decision, declared in its policy; a policy that does not say is refused. The destination governs any approval and Ship gives none. It does so only when the receipt, an authorization binding name, version, integrity, destination and dist-tag, a consumer policy naming the destination, the delivery mechanism and the protections it requires, and the evidence of those protections for that destination are present, and the artifact still matches the receipt's integrity. A missing or mismatched policy, a delivery mechanism other than the one delivered, missing, failed or out-of-scope protection evidence, an authorization for another name, version, integrity, destination or dist-tag, an artifact modified after Pack and an already staged or delivered version are each refused, name themselves and leave the destination as it was.

A declaration only: no status and no Case pointer.
