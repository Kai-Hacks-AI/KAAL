---
id: CHG12
guid: 984c253d-9db9-401d-bb38-247c0e7dbfd9
---

# PLAN - kaal-tests: the way of working first, as a Skill

## Why

The first live HOSTS publishing run failed on a jq slip that structural Cases never executed. The CPO's lesson: fake the environment, not the behaviour. The Owner's conclusion: the key is the Skill, the professional way of working, and not running everything through kaal-tests binaries. The harvest ([RT1](../../20-learnings/retros/RT1-harvest-of-the-first-attempt.md), [backlog](../../01-backlog/backlog.md)) kept the ideas and found that the machinery has live consumers ([inventory](../../14-operations/retirement-inventory.md)), so this Change adds the Skill beside it and retires nothing.

## Move: current to intended

One requirement in the enduring solution, [REQ19](../../11-requirements/REQ19.md), with its target Case beside it. [GAP1](gaps/GAP1-the-way-of-working-needs-no-command.md) and its change Case live only in this Change. Both Cases are RED today.

- **The Skill leads with the way of working.** Backlog W1 to W13: fake the environment and not the behaviour; success, failure and inconclusive scenarios for every decision; structural Cases are not evidence of function; downstream must not run when a prerequisite is unmet, asserted as a Case; UNKNOWN is never GREEN and stays distinct from FAIL; completeness apart from outcomes; one context per Case, beside its target; a Case verifies its own package's targets only.
- **A failing check points to the Skill.** The way of working states that a non-passing row names the verdict and the Skill that applies, and the agent reproduces locally with that Skill. The pointer guides investigation and never authorizes remediation (CPO, 10 Dec). The wording of the failure line is Engineering's (Workflow Standard); TESTS states what the Skill does with it.
- **One executable worked example** in `skills/kaal-tests/references/worked-example/`: a small decision step in the shape of the publishing guard, as `defective.sh` (the jq slip) and `corrected.sh`, run with the environment faked and the three scenarios: the successful one writes the correct decision (package, version, dist-tag), and the unsuccessful (FAIL) and inconclusive (UNKNOWN, exit 2) ones write no decision. It uses only the shell and jq. Engineering's TC613 (CHG36) is the real-world instance it points to.
- **AGENTS.md** in the package, one line pointing to the Skill, like the other packages. No commands are added and none is removed.
- **The existing command reference** (`run`, `verify`, `check-test-cases`, the reading rules) moves below the way of working, unchanged in behaviour. It is not the key.

## Needs (stated, not solved here)

- Engineering owns the workflow-step harness, the static gate and the Workflow Standard; HOSTS and PACKAGES own the fakes of their behaviour. The Skill names them as where to look and builds none of them.
- Any Skill edit changes the Skill digest that an eval Case pins, so the DO re-runs the Skill eval (GUIDES owns eval creation, REVIEWS running) with arms P, A and B on the worked example, N=1, exploratory.

## Amendment 1 (TC37 follows the latest run)

TC37 (C2, a change Case of a closed Change) pins the Skill digest to the fixed run 261205-02, so every Skill edit turns it RED until someone edits the Case. The Case now reads the **latest** retained RH0 run that records a Skill digest, so a Skill edit is judged by the eval re-run that the edit requires (arm B read all eight rows as the key says), and no run id is hard-coded again. This is the narrow change to an existing Case that the DO needs; it changes no behaviour of the package.

## Amendment 2 (CPO review of the DO, 10 Dec)

Two corrections found in the DO review. (1) A jq syntax or execution failure is an execution **ERROR** (exit 3 through the SHARES contract), not a verification FAIL: the worked example's defective step exits 3, and TC701 asserts exit 3 where it asserted any non-zero exit. (2) The Skill says that fakes are validated against the observed contract of the external system and not against the implementation's assumption; REQ19 states it. The Skill edit needs the eval re-run again.

## What this Change contains

REQ19 and TC701 (target Case), GAP1 and TC702 (change Case). Nothing else.

## Out of scope

Retiring any machinery (separate review with dependency evidence), the held machinery PLANs on collectors (CHG9 to CHG11: they follow demonstrated consumer need), a workflow harness, a static gate, any WIRE, ruleset or publication. No DO is authorized.
