# ACT - Engineering CHG41: the route row

This retrospective covers [CHG41](../../../../../../../engineering/.kaal/02-changes/CHG41/plan.md): PLAN [#4775](https://github.com/Kai-Hacks-AI/KAAL/pull/4775), amendments [#4801](https://github.com/Kai-Hacks-AI/KAAL/pull/4801) and [#4803](https://github.com/Kai-Hacks-AI/KAAL/pull/4803), and DO [#4802](https://github.com/Kai-Hacks-AI/KAAL/pull/4802). The workflow source `kaal-releases.yml` now has a `route` job that asks the RELEASES command whether a delivery fits the routes its paths declare. The tool, the line scripts (`route-line.sh`, `route-source.sh`) and the policy are read from `main` itself, never from the delivery or its target collector. A merge group is judged only when it holds exactly one pull request, and anything else is UNKNOWN. The row states its result as one summary line for a person and a JSON `result` output for an agent, from one value, on every path of the line script. TC624 went from RED 9 of 9 to GREEN; TC626 from RED 5 of 5 to GREEN. Nothing is wired: `.github/workflows` is untouched, there is no `release.conf`, no ruleset and no required check.

## Liked

- The merge-queue question was settled in the PLAN (one pull request per group, UNKNOWN as the net) instead of leaving it to the ruleset step.
- Reading the policy from `main` made the verdict independent of what it judges, and a Test Case shows a collector with another policy being refused.

## Learned

- A Test Case fixture can fail for the wrong reason: the copy filter dropped the bundled SHARES `dist` along with the package's own, so the real command could not run. It was a fixture defect and was fixed as one, not by weakening an assertion.
- An assertion of a neighbouring Change (CHG31 TC603, "no route row") can block a DO. It needed a narrow PLAN amendment before one line was lifted.
- A new Test Case added during review (the result for an agent, TC626) needs its own amendment first, even when the reviewer asks for it. The CHG26 row contract (summary and JSON output from one value) applies to every row, so it was missed by the first PLAN, not by the standard.

## Lacked

- A verdict stated before the line script runs is written by the same writer, but a failure before it can run at all (for example the checkout of `main` fails) writes no `result` output. A missing result is never PASS, because the job fails. Making every infrastructure failure state its result is a common workflow follow-up for all rows, not a CHG41 change.
- The route is not demonstrated on GitHub yet: no permitted or forbidden delivery, and no merge-queue path, has run through the row. That is step 3 and needs the WIREs first.

## Longed For

The WIRE of the row, then of `release.conf`, each with the Owner's own go, then route verification (permitted, forbidden and merge-queue deliveries), then the ruleset with a single-pull-request merge queue.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion.
