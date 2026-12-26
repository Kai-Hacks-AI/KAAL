# ACT - GUIDES CHG29, an intent about improvement is covered only by measured evidence (REQ24)

This closes CHG29 (PLAN [#5263](https://github.com/Kai-Hacks-AI/KAAL/pull/5263) with amendment 1; DO [#5360](https://github.com/Kai-Hacks-AI/KAAL/pull/5360)), Owner-approved at the PLAN and at the DO. It ran no evaluation, evaluator, pin, release Pick or Pack, tag or publication, and it re-judged no accepted evaluation.

## Liked

- The rule follows the CPO's amendment: a task that cites INT3 declares a fair contrast (the same information in every arm, a measure that cannot predetermine the winner, assertions the Bare arm can pass) and a run must record the per-arm measurement; gain, no gain and loss are all findings.
- TC95 was RED before the rule and the CPO's four review rounds each ended in a corrected scorer proved by executed pilots, on the pinned artifact: the three source-based findings of the last round each earned full credit before the fix and none does after.
- The pinned RH1 tarball was reproduced from its source commit `cdf32563` with Pick and Pack (both digests equal), so the pin needed no change.

## Learned

1. **A declaration is not a measurement.** The first implementation covered INT3 on the declaration alone and made TC64 GREEN with no run. A full verdict must also require the measurement from a run made under the current definition.
2. **A scorer that reads words earns words.** Keyword presence let reversed, optional and reworded rules earn credit. Each rule has to hold in one statement, and a statement that denies it, or a skill that also says the opposite, earns nothing. Each boundary needs its own negative pilot (strictly over 500, a calendar month is not 30 days, damage on arrival, unused, mandatory approval).
3. **Content credit must not depend on structure.** The assertions that measure policy coverage are judged on the skill's text alone, so the Bare arm can earn them even when its skill is invalid.
4. **A second route to the same claim stays open until it is closed.** The evaluation-level `kaal.intent` entry still covers INT3 without a measurement; it is a recorded compatibility exception for RH2 and RH3 (Owner decision) and a backlog item.

## Lacked

| Observation | Outcome | Evidence still needed |
|---|---|---|
| A run of RH1 task 4: the contrast measured per arm | not run | the Owner's authorization of an evaluation run and the evaluator the Owner chooses |
| TC64 GREEN (RH1 covers INT3) | RED on purpose: INT3 is UNKNOWN until a run records the contrast | that run |
| General semantic scoring of task 4 | the scorer is deterministic pattern matching: it may miss contradictions and reject valid paraphrases (Owner review, residual limitation) | blind or independent grading of the produced Skills when the run happens |
| Evaluation-level INT3 measurement | open, kept as a compatibility exception (RH2, RH3 keep their verdicts) | a separate Change: `01-backlog/eval-level-intent-measurement.md` |
| Independent reproduction of the pilots by the reviewer | review of code and tests only | the evaluator's own pilot before the run |

## Longed For

The first real run of RH1 under its own approval, so that INT3 meets a measurement. Then the Change that closes the evaluation-level route.
