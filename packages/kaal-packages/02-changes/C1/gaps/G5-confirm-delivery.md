# G5 - Confirm observes delivery

**Current:** The collector has no Confirm mechanism.

**Target:** Confirm observes what the destination serves and compares it with Pack.

**RED case T5:** At the local trial destination, verify that matching name, version and integrity produce a confirmed result. A missing version, wrong integrity or wrong requested channel must produce an unconfirmed result identifying the discrepancy.

**Trial needs:** B2.
