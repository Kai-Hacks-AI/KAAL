# Independence expectation: Intent

This is `core/C337`, a PLAN Change. It ships no code. A DO turns its planned tests GREEN. It records the Owner's decision on #3756 (3 Dec 2026): KAAL terminology and semantics inside a product are desired, and the rule that a product's published Skill must not say "KAAL" is replaced by an enforced rule of independence.

CASE today is one paragraph naming the four parallel concepts and says nothing about how products relate. The independence of products, and what a product says about the others, is an expectation of CASE, which Capabilities apply without depending on Core and Engineering enforces.

- **core/I60.** Every KAAL product is independent of every other, except Foundation and Hosting. It may use KAAL terminology and semantics. It states, in its own documents, the optional complementary value it gives when other KAAL products are installed, how to use that value, and how to run standalone without them. Nothing hides a hard dependency.

Not in this Change: the amendment of Controls' F21 and T777 (a Controls Change that follows this PLAN); any implementation, Wiring or enforcement (Engineering); any migration of a product; the choice of a licence policy beyond requiring it to be stated.
