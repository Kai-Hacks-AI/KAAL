---
id: RT1
guid: bfc6fc12-4dac-41a6-9112-ca356c8979b8
---

# RT1 - A ratchet baseline cannot shrink in the WIRE that deletes the file it allows (12-06)

**What happened.** WIRE #4134 deletes `ci.yml`. `verify Workflow names` (CTL36, a ratchet) failed with `stale-allowance`: its baseline still lists `ci.yml:generic-name`, and the judge wants the allowance gone in the same change. A WIRE travels alone (CTL42), and the baseline is not in `.github`, so no single change can be both correct and green.

**Why it repeats.** Every retirement of a baselined workflow (14 are queued) meets the same deadlock. We saw it only after raising the WIRE.

**Remedy.**
- **Tests** (owner CONTROLS): a Case that a change deleting a baselined subject, and nothing else, is not a stale allowance; the allowance is spent by the deletion.
- **Controls** (owner CONTROLS, judge; Engineering owns the baseline): the ratchet judge treats an allowance whose subject no longer exists as spent, and reports it as a fact for the next change to clean, instead of FAIL.
- **Guards / wiring** (owner Engineering): the retirement steps in the WIRE sources name the baseline entry to drop next; until the judge changes, the check stays non-required (it is).

**Open question for Kai.** Is a stale allowance after a deletion a failure, or a fact for the next change?
