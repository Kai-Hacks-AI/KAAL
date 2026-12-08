---
id: CHG20
guid: 1b6b24c8-f77d-44f4-b343-fd5e4ab85380
---

# PLAN - a pull request that changes SHARES is also judged on its head artifact

## Why

Kai, 12-08: normal practice is that main defends the current quality and the incoming change shows its own quality, and CI must use both. `KAAL guides` uses only the first for its supplier: it Picks and Packs SHARES from the pull request's **base** commit. For a pull request that changes SHARES as well (the joint promotion #4358 of SHARES CHG4 and GUIDES CHG6) the job therefore observes the head's SHARES Cases against main's old artifact, and nothing in CI ever builds or observes the head SHARES. The evidence of the incoming quality (46 GREEN, complete, on the head artifact) exists only from a local run.

## From

`engineering/.kaal/wiring/workflows/kaal-guides.yml` has one SHARES observation, against the artifact Picked and Packed from the base commit.

## To

1. The base observation stays exactly as it is: main's SHARES is the supplier that kaal-guides is judged against, and its report is the one the block of kaal-guides reads. It defends the current quality.
2. When the pull request changes `packages/kaal-shares` (the head differs from the base there), the job additionally Picks and Packs SHARES from the **head** with the same PACKAGES tool and `--tool-tarball`, extracts that tarball into a separate folder, places it as the package `dist` of a separate checkout of the head's SHARES (never over the base observation), and observes `kaal-tests verify packages/kaal-shares` there. Its report is kept as its own artifact, `kaal-shares-head-observer-report`, next to the head SHA. It shows the incoming quality.
3. **Candidate compatibility (CPO review on #4367).** A head observation of SHARES alone does not show that kaal-guides works with the incoming SHARES. When the pull request changes SHARES **and** touches kaal-guides, the job, after the base run has finished and its reports are kept, installs the head SHARES tarball of step 2 as the dependency of kaal-guides in place of the base one (same `npm install --no-save --no-package-lock --ignore-scripts`), observes TC7 and hands the head SHARES report and the TC7 report as one array to `verify packages/kaal-guides`, and keeps that run as its own artifact, `kaal-guides-candidate-observer-report`. The base guard is never replaced: it runs first, with its own reports and artifacts, and the candidate steps run whatever its result.
4. **Evidence identity.** Next to the head report and the candidate report the job keeps `kaal-candidate-evidence.json` with the pull request head SHA, the base SHA and the content integrity digest that Pack printed for the head SHARES tarball, so each report is bound to the source commit and to the exact artifact it was observed on.
5. The head observation is evidence, not a second judge: its Cases are observed exactly as they are, nothing is skipped or weakened, and RED or UNKNOWN stay visible in the report. A failed Pick, Pack or extraction fails the job and leaves the evidence UNKNOWN. A pull request that does not change SHARES runs no head step.
6. Everything else of CHG17 and CHG19 stays. The workflow is installed only by a WIRE, which needs the Owner's GO; this Change edits the source. The DO follows the promotion of CHG19, whose workflow it extends.

## Because

Main defends what is current and the pull request shows what comes in; a gate that sees only one of them says nothing about the other. The base artifact is the stable supplier for the consumer; the head artifact is the only honest evidence for a change to the supplier.

## Cases

[TC39](gaps/GAP1-guides-workflow-observes-the-head-supplier.case.test.ts) verifies [GAP1](gaps/GAP1-guides-workflow-observes-the-head-supplier.md). RED today: the workflow has no head observation of SHARES, no candidate run of kaal-guides and no evidence identity.

## Out of scope

The installing WIRE, any ruleset or required check, the judgement of the head report, SHARES and GUIDES content, Windows and macOS.
