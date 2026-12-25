# ACT - GUIDES CHG31, a declared exploratory evaluation is legitimate and never qualifying (REQ27)

This closes CHG31 (PLAN [#5353](https://github.com/Kai-Hacks-AI/KAAL/pull/5353) with amendments 1 and 2; DO [#5357](https://github.com/Kai-Hacks-AI/KAAL/pull/5357)), Owner-approved at the PLAN and at the DO. It ran no evaluation, no release Pick or Pack, no tag and no publication, and it changed no gate.

## Liked

- TC98 was written and RED before any rule existed, and each review finding arrived with a RED Case before its fix: amendment 1 (duplicate, chained, self-mapping and malformed equivalents) and amendment 2 (an exploratory baseline for a targeted evaluation).
- The Owner-side review found a route around REQ19 that the author's own Cases had not: a one-repeat exploratory definition passes its own gate, so it also passed as the "full standard" baseline of `kaal.targeted`.
- The simple path is now explicit and bounded: one run per arm is legitimate when declared, and the verdict says in its own words that a PASS is structural, not a qualification.

## Learned

1. **A new way to pass a gate changes every place that reuses that gate.** `judgeTargeted()` reuses the definition gate as its meaning of "the full standard"; adding an exploratory pass to the gate silently weakened it. When a gate gains a legitimate lighter path, search for its consumers.
2. **A label on a verdict does not bind the consumer.** `EXPLORATORY_NOT_QUALIFYING` is information; enforcement belongs to each consumer's gate and is recorded as `01-backlog/exploratory-verdict-gates.md`.
3. **Equivalence has to stand on an executed arm.** Chains and self-references make an arm that was never run vouch for another, so they are refused.

## Lacked

| Observation | Outcome | Evidence still needed |
|---|---|---|
| A real exploratory BASS run under the new declaration (KHAI PLAYS #5316) | not run | the Owner's go for an evaluation run and the consumer's own definition |
| Consumer gates that refuse a verdict carrying `EXPLORATORY_NOT_QUALIFYING` | not built | a separate Change by the consumer's owner (backlog item) |
| Harness portability beyond one run folder per harness | not addressed | a design for a harness dimension, if it is wanted |
| Windows witness | unchanged | CHG27 |

## Longed For

The first exploratory evaluation to use the declaration, so the rule meets a real definition. Then the gate backlog item, decided by the Owner.
