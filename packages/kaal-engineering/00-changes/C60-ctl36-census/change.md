# C60 change

## Design

A census record `engineering/placement/census/workflow-names.json`, schema `kaal-engineering/census-workflow-names@1`: one entry per `.github/workflows/*.yml`, sorted by file: `{ file, name, finding }`, `finding` being `generic-name`, `missing-name`, `duplicate-name` or null. It is read from the workflow files and is advisory evidence, not enforcement.

The Case compares the record with the files read now, and the record's findings with CTL36's `baseline.json`: equal, so the baseline is neither short (an unlisted finding) nor stale (a renamed or removed workflow). The record is updated in the same pull request that removes or renames a workflow (a WIRE), as the baseline is.

Observed today, not estimated: 24 workflow files, 3 findings, equal to the baseline. `CTL36.md` still says "five" in its prose; that is Release's file, so I report it to Release and do not edit it.

## One new Case

T1922 (F254), RED in this PLAN (`.red.mjs`): the record is absent.

## Not here

No WIRE, ruleset, workflow or baseline change; no change to CTL36 or its judge (Release). The WIRE that makes CTL36 operational is Release's and needs the Owner's go.
