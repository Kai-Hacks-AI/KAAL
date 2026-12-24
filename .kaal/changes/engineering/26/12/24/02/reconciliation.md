# CHG75 DO reconciliation: per-file inventory

Baseline `767f9f62` (the collector one commit before the DO) against the final DO head `aba2ab20`. Each cell is tests/pass/fail (the second table adds skipped). Source-test results, not CI conclusions.

## The 58-file set (normal checkout)

`grep -rlE "kaal-hosts|judge-workflows|derive-verdict|hosts\.conf" --include=*.case.test.ts engineering`, run with `node --experimental-strip-types --test --test-reporter=tap <file>` per file, `NODE_TEST_CONTEXT` unset. Totals: baseline 338/328/10, final 338/335/3.

| file | base tests/pass/fail | final tests/pass/fail |
|---|---|---|
| `engineering_.kaal_02-changes_CHG12_gaps_GAP1-no-three-os-workflow.case.test.ts` | 1/1/0 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG14_gaps_GAP1-hosts-run-lacks-what-its-cases-need.case.test.ts` | 2/2/0 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG21_gaps_GAP1-hosts-three-os-needs-only-hosts.case.test.ts` | 3/3/0 | 3/3/0 |
| `engineering_.kaal_02-changes_CHG26_gaps_GAP1-required-rows-have-fixed-names-and-positive-evidence.case.test.ts` | 7/7/0 | 7/7/0 |
| `engineering_.kaal_02-changes_CHG27_gaps_GAP1-identify-judges-the-change-not-the-lag.case.test.ts` | 7/7/0 | 7/7/0 |
| `engineering_.kaal_02-changes_CHG29_gaps_GAP1-workflows-reach-the-packages-tool-through-one-place.case.test.ts` | 6/6/0 | 6/6/0 |
| `engineering_.kaal_02-changes_CHG31_gaps_GAP1-planned-check-has-one-place.case.test.ts` | 5/5/0 | 5/5/0 |
| `engineering_.kaal_02-changes_CHG33_gaps_GAP1-impact-is-decided-from-the-conf.case.test.ts` | 8/8/0 | 8/8/0 |
| `engineering_.kaal_02-changes_CHG33_gaps_GAP2-the-decision-lists-the-whole-tree.case.test.ts` | 5/5/0 | 5/5/0 |
| `engineering_.kaal_02-changes_CHG36_gaps_GAP1-the-guard-step-runs.case.test.ts` | 12/12/0 | 12/12/0 |
| `engineering_.kaal_02-changes_CHG39_gaps_GAP2-engineering-has-the-shape.case.test.ts` | 2/2/0 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG3_gaps_GAP1-gate-behaviour.case.test.ts` | 1/1/0 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG41_gaps_GAP1-a-delivery-is-checked-against-its-route.case.test.ts` | 9/9/0 | 9/9/0 |
| `engineering_.kaal_02-changes_CHG41_gaps_GAP2-the-route-row-states-its-result-for-an-agent.case.test.ts` | 5/5/0 | 5/5/0 |
| `engineering_.kaal_02-changes_CHG43_gaps_GAP4-one-verifier-two-consumers.case.test.ts` | 7/7/0 | 7/7/0 |
| `engineering_.kaal_02-changes_CHG43_gaps_GAP5-authenticity-identity-correspondence.case.test.ts` | 11/11/0 | 11/11/0 |
| `engineering_.kaal_02-changes_CHG46_gaps_GAP2-github-has-one-home-in-engineering.case.test.ts` | 3/2/1 | 3/2/1 |
| `engineering_.kaal_02-changes_CHG4_gaps_GAP1-hosts-cases-run-on-one-os-only.case.test.ts` | 1/0/1 | 1/0/1 |
| `engineering_.kaal_02-changes_CHG62_gaps_GAP10-the-relation-step-conceals-no-failure.case.test.ts` | 9/9/0 | 9/9/0 |
| `engineering_.kaal_02-changes_CHG62_gaps_GAP3-tag-is-protected.case.test.ts` | 12/12/0 | 12/12/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP1-every-item-of-the-standard-is-judged.case.test.ts` | 2/2/0 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP2-the-live-tree-has-one-workflow-and-one-conf-per-capability.case.test.ts` | 3/3/0 | 3/3/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP3-violations-stay-fail-and-missing-evidence-stays-unknown.case.test.ts` | 4/4/0 | 4/4/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP4-every-workflow-has-an-owner.case.test.ts` | 3/3/0 | 3/3/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP5-every-existing-item-has-a-working-check.case.test.ts` | 14/14/0 | 14/14/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP6-the-judge-neither-condemns-nor-passes-wrongly.case.test.ts` | 17/17/0 | 17/17/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP7-one-tested-helper-derives-the-verdict-of-the-binding-lanes.case.test.ts` | 6/6/0 | 6/6/0 |
| `engineering_.kaal_02-changes_CHG66_blocks_BLK1-the-judge-is-on-main.case.test.ts` | 1/1/0 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP1-ci-judges-the-workflows-and-says-the-verdict.case.test.ts` | 2/2/0 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP2-the-row-runs-whenever-engineering-is-touched.case.test.ts` | 6/6/0 | 6/6/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP3-wiring-the-row-adds-no-violation.case.test.ts` | 2/2/0 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP4-the-baseline-is-reproducible-from-a-revision.case.test.ts` | 2/2/0 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP5-a-delivery-cannot-change-its-own-judgement.case.test.ts` | 3/3/0 | 3/3/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP1-the-summary-is-a-table-by-capability.case.test.ts` | 3/3/0 | 3/3/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP2-each-capability-has-its-findings-collapsed.case.test.ts` | 1/1/0 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP3-a-finding-tells-an-agent-what-to-fix.case.test.ts` | 4/4/0 | 4/4/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP4-an-agent-is-told-where-to-look.case.test.ts` | 4/4/0 | 4/4/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP5-the-github-workflows-have-an-owner.case.test.ts` | 2/2/0 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG69_gaps_GAP4-observe-engineering-always-runs-and-holds-the-products.case.test.ts` | 2/2/0 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG70_gaps_GAP5-the-split-keeps-all-the-coverage-of-tc725.case.test.ts` | 2/2/0 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG71_gaps_GAP1-a-failed-registry-read-is-stated-and-blocks.case.test.ts` | 5/5/0 | 5/5/0 |
| `engineering_.kaal_02-changes_CHG71_gaps_GAP3-the-judge-finds-nothing-to-classify.case.test.ts` | 1/1/0 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG73_gaps_GAP1-the-conf-source-decides-impact.case.test.ts` | 1/1/0 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG73_gaps_GAP2-identify-states-its-decision.case.test.ts` | 1/1/0 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG73_gaps_GAP3-the-judge-finds-the-shape.case.test.ts` | 1/1/0 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG75_gaps_GAP1-the-judge-finds-the-lanes.case.test.ts` | 1/0/1 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG75_gaps_GAP2-the-flags-decide-which-lanes-run.case.test.ts` | 1/0/1 | 1/1/0 |
| `engineering_.kaal_02-changes_CHG75_gaps_GAP3-only-the-binding-lanes-decide.case.test.ts` | 2/0/2 | 2/2/0 |
| `engineering_.kaal_02-changes_CHG75_gaps_GAP4-a-lane-that-finished-unknown-reaches-the-aggregate-as-unknown.case.test.ts` | 3/0/3 | 3/3/0 |
| `engineering_.kaal_02-changes_CHG78_gaps_GAP1-the-helper-keeps-unknown-apart-from-fail.case.test.ts` | 5/5/0 | 5/5/0 |
| `engineering_.kaal_02-changes_CHG78_gaps_GAP2-the-judge-asks-for-the-outcome-a-lane-exports.case.test.ts` | 9/9/0 | 9/9/0 |
| `engineering_.kaal_15-defects_D1-live-workflows-violate-the-standard.case.test.ts` | 1/0/1 | 1/0/1 |
| `engineering_13-source_github_workflows_derive-verdict.case.test.ts` | 6/6/0 | 6/6/0 |
| `engineering_13-source_github_workflows_judge-row.case.test.ts` | 25/25/0 | 25/25/0 |
| `engineering_13-source_github_workflows_judge.case.test.ts` | 54/54/0 | 54/54/0 |
| `engineering_13-source_github_workflows_judgement-render.case.test.ts` | 17/17/0 | 17/17/0 |
| `engineering_13-source_github_workflows_kaal-hosts.case.test.ts` | 5/5/0 | 5/5/0 |
| `engineering_13-source_github_workflows_live.case.test.ts` | 1/1/0 | 1/1/0 |

## The 101-file superset (clones with the HOSTS dist built)

Every `*.test.ts` and `*.test.mjs` file mentioning `kaal-hosts`, `judge-workflows`, `derive-verdict`, `hosts.conf`, `.github/scripts`, `workflows/standard` or `KAAL_HOSTS`. Totals: baseline 536/493/18 with 25 skipped, final 536/500/11 with 25 skipped. The six CHG41 failures are a clone artefact (green in the normal checkout at both heads).

| file | base tests/pass/fail/skip | final tests/pass/fail/skip |
|---|---|---|
| `engineering_.kaal_02-changes_CHG12_gaps_GAP1-no-three-os-workflow.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG14_gaps_GAP1-hosts-run-lacks-what-its-cases-need.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG1_blocks_BLK1-authorized-publisher-identity.test.ts` | 1/0/0/1 | 1/0/0/1 |
| `engineering_.kaal_02-changes_CHG21_gaps_GAP1-hosts-three-os-needs-only-hosts.case.test.ts` | 3/3/0/0 | 3/3/0/0 |
| `engineering_.kaal_02-changes_CHG26_gaps_GAP1-required-rows-have-fixed-names-and-positive-evidence.case.test.ts` | 7/7/0/0 | 7/7/0/0 |
| `engineering_.kaal_02-changes_CHG27_gaps_GAP1-identify-judges-the-change-not-the-lag.case.test.ts` | 7/7/0/0 | 7/7/0/0 |
| `engineering_.kaal_02-changes_CHG29_gaps_GAP1-workflows-reach-the-packages-tool-through-one-place.case.test.ts` | 6/6/0/0 | 6/6/0/0 |
| `engineering_.kaal_02-changes_CHG31_gaps_GAP1-planned-check-has-one-place.case.test.ts` | 5/5/0/0 | 5/5/0/0 |
| `engineering_.kaal_02-changes_CHG31_gaps_GAP2-the-aggregate-cannot-lose-a-failure.case.test.ts` | 4/4/0/0 | 4/4/0/0 |
| `engineering_.kaal_02-changes_CHG32_gaps_GAP1-staging-is-preceded-by-a-preflight.case.test.ts` | 9/9/0/0 | 9/9/0/0 |
| `engineering_.kaal_02-changes_CHG33_gaps_GAP1-impact-is-decided-from-the-conf.case.test.ts` | 8/8/0/0 | 8/8/0/0 |
| `engineering_.kaal_02-changes_CHG33_gaps_GAP2-the-decision-lists-the-whole-tree.case.test.ts` | 5/5/0/0 | 5/5/0/0 |
| `engineering_.kaal_02-changes_CHG34_gaps_GAP2-a-failed-pick-says-one-line.exit.case.test.ts` | 3/3/0/0 | 3/3/0/0 |
| `engineering_.kaal_02-changes_CHG36_gaps_GAP1-the-guard-step-runs.case.test.ts` | 12/12/0/0 | 12/12/0/0 |
| `engineering_.kaal_02-changes_CHG39_gaps_GAP2-engineering-has-the-shape.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG3_gaps_GAP1-gate-behaviour.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG41_gaps_GAP1-a-delivery-is-checked-against-its-route.case.test.ts` | 9/5/4/0 | 9/5/4/0 |
| `engineering_.kaal_02-changes_CHG41_gaps_GAP2-the-route-row-states-its-result-for-an-agent.case.test.ts` | 5/3/2/0 | 5/3/2/0 |
| `engineering_.kaal_02-changes_CHG43_gaps_GAP4-one-verifier-two-consumers.case.test.ts` | 7/7/0/0 | 7/7/0/0 |
| `engineering_.kaal_02-changes_CHG43_gaps_GAP5-authenticity-identity-correspondence.case.test.ts` | 11/11/0/0 | 11/11/0/0 |
| `engineering_.kaal_02-changes_CHG46_gaps_GAP2-github-has-one-home-in-engineering.case.test.ts` | 3/2/1/0 | 3/2/1/0 |
| `engineering_.kaal_02-changes_CHG46_gaps_GAP3-workflows-call-wired-scripts-only.case.test.ts` | 3/3/0/0 | 3/3/0/0 |
| `engineering_.kaal_02-changes_CHG47_gaps_GAP1-standard-states-the-lanes.case.test.ts` | 7/7/0/0 | 7/7/0/0 |
| `engineering_.kaal_02-changes_CHG4_gaps_GAP1-hosts-cases-run-on-one-os-only.case.test.ts` | 1/0/1/0 | 1/0/1/0 |
| `engineering_.kaal_02-changes_CHG62_gaps_GAP10-the-relation-step-conceals-no-failure.case.test.ts` | 9/9/0/0 | 9/9/0/0 |
| `engineering_.kaal_02-changes_CHG62_gaps_GAP3-tag-is-protected.case.test.ts` | 12/12/0/0 | 12/12/0/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP1-every-item-of-the-standard-is-judged.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP2-the-live-tree-has-one-workflow-and-one-conf-per-capability.case.test.ts` | 3/3/0/0 | 3/3/0/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP3-violations-stay-fail-and-missing-evidence-stays-unknown.case.test.ts` | 4/4/0/0 | 4/4/0/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP4-every-workflow-has-an-owner.case.test.ts` | 3/3/0/0 | 3/3/0/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP5-every-existing-item-has-a-working-check.case.test.ts` | 14/14/0/0 | 14/14/0/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP6-the-judge-neither-condemns-nor-passes-wrongly.case.test.ts` | 17/17/0/0 | 17/17/0/0 |
| `engineering_.kaal_02-changes_CHG65_gaps_GAP7-one-tested-helper-derives-the-verdict-of-the-binding-lanes.case.test.ts` | 6/6/0/0 | 6/6/0/0 |
| `engineering_.kaal_02-changes_CHG66_blocks_BLK1-the-judge-is-on-main.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP1-ci-judges-the-workflows-and-says-the-verdict.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP2-the-row-runs-whenever-engineering-is-touched.case.test.ts` | 6/6/0/0 | 6/6/0/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP3-wiring-the-row-adds-no-violation.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP4-the-baseline-is-reproducible-from-a-revision.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG66_gaps_GAP5-a-delivery-cannot-change-its-own-judgement.case.test.ts` | 3/3/0/0 | 3/3/0/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP1-the-summary-is-a-table-by-capability.case.test.ts` | 3/3/0/0 | 3/3/0/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP2-each-capability-has-its-findings-collapsed.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP3-a-finding-tells-an-agent-what-to-fix.case.test.ts` | 4/4/0/0 | 4/4/0/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP4-an-agent-is-told-where-to-look.case.test.ts` | 4/4/0/0 | 4/4/0/0 |
| `engineering_.kaal_02-changes_CHG67_gaps_GAP5-the-github-workflows-have-an-owner.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG69_gaps_GAP4-observe-engineering-always-runs-and-holds-the-products.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG70_gaps_GAP5-the-split-keeps-all-the-coverage-of-tc725.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG71_gaps_GAP1-a-failed-registry-read-is-stated-and-blocks.case.test.ts` | 5/5/0/0 | 5/5/0/0 |
| `engineering_.kaal_02-changes_CHG71_gaps_GAP2-a-failed-verify-or-publish-is-never-a-pass.case.test.ts` | 4/4/0/0 | 4/4/0/0 |
| `engineering_.kaal_02-changes_CHG71_gaps_GAP3-the-judge-finds-nothing-to-classify.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG73_gaps_GAP1-the-conf-source-decides-impact.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG73_gaps_GAP2-identify-states-its-decision.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG73_gaps_GAP3-the-judge-finds-the-shape.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG75_gaps_GAP1-the-judge-finds-the-lanes.case.test.ts` | 1/0/1/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG75_gaps_GAP2-the-flags-decide-which-lanes-run.case.test.ts` | 1/0/1/0 | 1/1/0/0 |
| `engineering_.kaal_02-changes_CHG75_gaps_GAP3-only-the-binding-lanes-decide.case.test.ts` | 2/0/2/0 | 2/2/0/0 |
| `engineering_.kaal_02-changes_CHG75_gaps_GAP4-a-lane-that-finished-unknown-reaches-the-aggregate-as-unknown.case.test.ts` | 3/0/3/0 | 3/3/0/0 |
| `engineering_.kaal_02-changes_CHG78_gaps_GAP1-the-helper-keeps-unknown-apart-from-fail.case.test.ts` | 5/5/0/0 | 5/5/0/0 |
| `engineering_.kaal_02-changes_CHG78_gaps_GAP2-the-judge-asks-for-the-outcome-a-lane-exports.case.test.ts` | 9/9/0/0 | 9/9/0/0 |
| `engineering_.kaal_15-defects_D1-live-workflows-violate-the-standard.case.test.ts` | 1/0/1/0 | 1/0/1/0 |
| `engineering_13-source_github_workflows_derive-verdict.case.test.ts` | 6/6/0/0 | 6/6/0/0 |
| `engineering_13-source_github_workflows_judge-row.case.test.ts` | 25/25/0/0 | 25/25/0/0 |
| `engineering_13-source_github_workflows_judge.case.test.ts` | 54/54/0/0 | 54/54/0/0 |
| `engineering_13-source_github_workflows_judgement-render.case.test.ts` | 17/17/0/0 | 17/17/0/0 |
| `engineering_13-source_github_workflows_kaal-hosts.case.test.ts` | 5/5/0/0 | 5/5/0/0 |
| `engineering_13-source_github_workflows_live.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `packages_kaal-guards_02-changes_CHG1_11-requirements_test-cases_TC9-nfr2.test.ts` | 1/0/1/0 | 1/0/1/0 |
| `packages_kaal-hosts_02-changes_CHG11_gaps_GAP1-hosts-has-no-file-functions.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `packages_kaal-hosts_02-changes_CHG13_gaps_GAP2-identity-is-named-for-the-publisher.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `packages_kaal-hosts_02-changes_CHG13_gaps_GAP3-declarations-are-optional.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `packages_kaal-hosts_02-changes_CHG16_gaps_GAP2-no-verify-self.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `packages_kaal-hosts_02-changes_CHG24_gaps_GAP1-no-machinery-check.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `packages_kaal-hosts_02-changes_CHG28_gaps_GAP2-readiness-record-is-stale.case.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `packages_kaal-hosts_02-changes_CHG2_gaps_GAP1-no-github-app-abstraction.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `packages_kaal-hosts_02-changes_CHG5_gaps_GAP1-hosts-says-nothing-about-its-host.case.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `packages_kaal-hosts_11-requirements_TC102.test.ts` | 3/3/0/0 | 3/3/0/0 |
| `packages_kaal-hosts_11-requirements_TC105.test.ts` | 4/4/0/0 | 4/4/0/0 |
| `packages_kaal-hosts_11-requirements_TC106.test.ts` | 5/5/0/0 | 5/5/0/0 |
| `packages_kaal-hosts_11-requirements_TC14.test.ts` | 9/9/0/0 | 9/9/0/0 |
| `packages_kaal-hosts_11-requirements_TC17.test.ts` | 6/6/0/0 | 6/6/0/0 |
| `packages_kaal-hosts_11-requirements_TC2.test.ts` | 5/5/0/0 | 5/5/0/0 |
| `packages_kaal-hosts_11-requirements_TC3.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `packages_kaal-hosts_11-requirements_TC42.test.ts` | 11/11/0/0 | 11/11/0/0 |
| `packages_kaal-hosts_11-requirements_TC45.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `packages_kaal-hosts_11-requirements_TC57.test.ts` | 6/6/0/0 | 6/6/0/0 |
| `packages_kaal-hosts_11-requirements_TC6.test.ts` | 2/2/0/0 | 2/2/0/0 |
| `packages_kaal-hosts_11-requirements_TC80.test.ts` | 11/1/0/10 | 11/1/0/10 |
| `packages_kaal-hosts_11-requirements_TC81.test.ts` | 7/7/0/0 | 7/7/0/0 |
| `packages_kaal-hosts_11-requirements_TC82.test.ts` | 6/6/0/0 | 6/6/0/0 |
| `packages_kaal-hosts_11-requirements_TC83.test.ts` | 8/8/0/0 | 8/8/0/0 |
| `packages_kaal-hosts_11-requirements_TC84.test.ts` | 17/17/0/0 | 17/17/0/0 |
| `packages_kaal-hosts_11-requirements_TC85.test.ts` | 6/6/0/0 | 6/6/0/0 |
| `packages_kaal-hosts_11-requirements_TC86.test.ts` | 1/1/0/0 | 1/1/0/0 |
| `packages_kaal-hosts_11-requirements_TC89.test.ts` | 6/0/0/6 | 6/0/0/6 |
| `packages_kaal-hosts_11-requirements_TC96.test.ts` | 7/0/0/7 | 7/0/0/7 |
| `packages_kaal-hosts_11-requirements_TC98.test.ts` | 7/6/0/1 | 7/6/0/1 |
| `packages_kaal-packages_03-changes_CHG32_gaps_GAP1-no-release-readiness-record.case.test.ts` | 7/7/0/0 | 7/7/0/0 |
| `packages_kaal-packages_03-changes_CHG37_gaps_GAP1-the-bundled-hosts-predates-its-provenance-source.case.test.ts` | 7/7/0/0 | 7/7/0/0 |
| `packages_kaal-packages_03-changes_CHG37_gaps_GAP2-packages-cannot-read-the-provenance-source.case.test.ts` | 3/3/0/0 | 3/3/0/0 |
| `packages_kaal-packages_11-requirements_T22-release-readiness.test.ts` | 7/7/0/0 | 7/7/0/0 |
| `packages_kaal-reviews_11-requirements_NFR1-judgement-without-decision.test.ts` | 1/0/1/0 | 1/0/1/0 |
| `packages_kaal-tests_02-changes_C1_blocks_B5-node-24-runtime.test.ts` | 1/1/0/0 | 1/1/0/0 |
