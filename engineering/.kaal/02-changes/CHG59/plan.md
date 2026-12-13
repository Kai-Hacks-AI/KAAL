---
id: CHG59
guid: 20a786e2-cd4d-4f7c-8c0b-760fbe99e6b9
---

# PLAN - Engineering prototype: the planning scope becomes visible on GitHub

## Why

Kai (CPO decision on the PLANS roadmap, Prototype → Next → Latest): Engineering establishes the operational surface and provisional controls for planning before PLANS supplies the authoritative capability, so we learn from use early. People and agents should see what changed in a plan, what blocks it and what is missing, on the pull request and on a schedule. CI first, cron second, hooks optional. The prototype must not depend on a PLANS command: it is demonstrated against its own provisional contract, and equivalence with `kaal-plans verify <plan.md>` is the evidence for its replacement, not a condition for starting. Engineering never becomes a semantic authority: it states facts, never readiness.

## From

A pull request that touches a plan shows nothing about the plan. Which plans changed, whether the delivery carries only plans, which blocks exist and whether the Cases a plan names exist is found by reading files by hand.

## To

One reader, `engineering/13-source/github/scripts/plans-facts.sh`, with two entries, both read-only and both labelled `plans (provisional):` in every line:

1. `plans-facts.sh <root> <changed-paths-file>` (the CI row, first surface). A planning scope is any `02-plans/` folder (decision: `02-plans` is introduced independently of the layout renumbering); a plan is `02-plans/<name>/plan.md`. For each changed plan it states: the frontmatter `id` and `guid` (or `frontmatter UNKNOWN (<why>)` when missing or unreadable), each Case the plan links by a relative `*.test.ts` path with `exists` or `missing`, and each file under the plan's `blocks/` with its heading verbatim. It states the delivery: `plan-only (<n> paths)` when every changed path lies under a `02-plans/` folder, else `mixed (<p> plan paths, <o> other paths)`. It states no block state, no readiness and no reason it blocks: those are PLANS semantics. That a linked Case file `exists` is a fact about the file, never about the Case's state: all Cases existing, or later all GREEN, does not make a plan ready, and no line may suggest it. Readiness stays PLANS' judgement. A delivery that touches no planning scope prints `plans (provisional): nothing to check (no planning scope touched)`.
2. `plans-facts.sh <root> --all` (the cron report, second surface). The same facts for every plan in every planning scope of the tree; it writes nothing but stdout and the job summary and publishes nothing.

Every line also goes to the job summary. The exit status is 0 in every outcome except a usage error (1). The hook (E4) is optional and not built here; when it is, it calls the same command as the row.

Replacement and retirement (explicit, per surface):

| Surface | Provisional today | Replaced when | Evidence of replacement | Retirement |
| --- | --- | --- | --- | --- |
| CI row `KAAL plans` (E1) | `plans-facts.sh <root> <changed-paths-file>` | the row calls `kaal-plans verify <plan.md>` (and later `ready`) | a Case on main in which the row's output for a fixture equals the command's result on the same fixture | the reader is deleted from Engineering in the Change that makes the row call the command; the row name and summary shape stay |
| Cron report (E3) | `plans-facts.sh <root> --all` | the report calls `kaal-plans list plan\|block` and `ready` | a Case in which a fixture's report equals the commands' output | the reader is deleted in the same Change |

## Because

The delivery is where judgement belongs, so the row comes first; cron is cheap and report-only. Facts are enough to learn from: they are checkable and cannot be wrong about meaning, while a readiness verdict in Engineering would compete with the capability. One reader for both surfaces keeps them from drifting and means one thing to retire. "Provisional" in every line keeps anyone from reading the prototype as the product.

## Test Cases

[TC668](gaps/GAP1-a-changed-plan-states-its-facts.case.test.ts) verifies [GAP1](gaps/GAP1-a-changed-plan-states-its-facts.md); [TC669](gaps/GAP2-the-prototype-judges-nothing-and-never-reads-green.case.test.ts) verifies [GAP2](gaps/GAP2-the-prototype-judges-nothing-and-never-reads-green.md); [TC670](gaps/GAP3-the-delivery-is-plan-only-or-mixed-and-nothing-touched-is-said.case.test.ts) verifies [GAP3](gaps/GAP3-the-delivery-is-plan-only-or-mixed-and-nothing-touched-is-said.md); [TC671](gaps/GAP4-the-cron-report-reads-the-same-facts-and-writes-nothing.case.test.ts) verifies [GAP4](gaps/GAP4-the-cron-report-reads-the-same-facts-and-writes-nothing.md). All are RED today (no script) and run the real script against throwaway trees.

## Order

The collector `kaal/engineering/plans-prototype` is cut from main. The DO adds the reader only. Each surface that runs it is its own Change and WIRE with Kai's own go: the `KAAL plans` row, then the cron workflow. Nothing here installs a workflow, changes a ruleset or makes a check required.

## Needs (stated, not solved here)

- The `KAAL plans` workflow row and a cron workflow (own WIREs, Kai's go); making the row required for planning deliveries is a ruleset change (Kai's go).
- Exclusive `plan/*` delivery needs a planning scope's `release.conf` (PLANS roadmap S3) and a one-segment step (RELEASES). This prototype does not wait for either: it reads files whatever the route.
- The merge-queue witness that `route` refuses a mixed delivery is not shown yet and needs Kai's go; it is outside this Change.
- Case and block state (GREEN/RED) is not read here, so nothing can be read as ready. When wanted, it comes from TESTS through the Observer report, never from Engineering's own judgement.

## Out of scope

Any WIRE, workflow, ruleset or variable; readiness, "why it blocks" and "what releases it" (PLANS); a hook; a `plan/*` route; layout renumbering.
