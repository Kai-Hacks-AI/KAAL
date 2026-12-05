---
id: CHG2
guid: dbe50937-e988-4360-b0a3-c8946110d15f
---

# PLAN - CI runs the Cases of the new Change layout

## Why

HOSTS reports (HOSTS PR #3980, need N1) that CI's `run Cases` job is empty for kaal-hosts. An empty report is not verification, and the CPO will not promote on it. Engineering runs the carried Cases as the consumer, so the discovery is Engineering's to fix.

## From

`run Cases` (`.github/workflows/controls-act.yml`) lists the carried Cases with `engineering/release-management/05-src/phase/list-carried-cases.mjs`. That lister knows one layout: a capability root is a folder with `00-changes`, a carried Change is a `00-changes/C<n>-<name>` folder new compared with main, and its Cases come from the Change's `C<n>.md` record. The new layout puts a Change at `02-changes/<id>/plan.md`, its gaps and blocks beside their change Cases (`*.case.test.*`), and the enduring Cases beside the requirements they verify (`11-requirements/TC<n>.test.*`). None of it is seen, so the job lists nothing, writes `{}` and passes. The same holds for every capability in the new layout: boots, changes, guides, hosts, packages, plans and tests.

## To

For a pull request into a collector, the lister also lists, from the merge result and for each new-layout Change that is carried (a `02-changes/<id>` folder absent on main):

- the Case files inside that Change's folder, and
- the Case files of the same capability that verify a guid the Change's gaps and blocks name in `targets` (the enduring Cases beside their requirements).

A Case file is a test file whose frontmatter declares `verifies`. A test file without it is not a Case and is not listed. A Change already on main is not listed again, and the legacy layout is untouched. The listed Cases are run by the job's runner as before and the run is retained as the report artifact. An empty list stays visible as an empty report, never as a pass of its own.

## Case

[TC3](gaps/GAP1-new-layout-cases-not-discovered.case.test.ts) verifies [GAP1](gaps/GAP1-new-layout-cases-not-discovered.md). It builds a fixture tree (a main with one capability, a collector that adds a new-layout Change with a gap, a change Case, an enduring requirement Case and a test file that is not a Case), runs the public lister command `list-carried-cases.mjs --main --pr` on it, and expects exactly the two Cases. It is RED today: the lister prints nothing for the new layout.

## Open

- **Runner.** The job runs `kaal-testing run` of the legacy capability. Whether it runs `.ts` Cases, or the job should call `kaal-tests observe` for new-layout Cases, is decided in DO with evidence from a HOSTS run. This PLAN says only what is discovered.
- **Retention.** `run-report` is kept one day. Retaining the run for promotion evidence is a separate question for the CPO.

## Out of scope

Changing any Case of another capability, the legacy layout, `observe Cases` and Act's judgement of the report, and any ruleset. Ids follow Core's assignment at DO. Nothing here is wired.
