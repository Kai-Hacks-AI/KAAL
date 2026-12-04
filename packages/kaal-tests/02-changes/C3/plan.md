# PLAN - PR-driven eval: the smallest setup

## Why

The eval baseline of 4 December showed what a Skill does and does not change, but it was run by hand and nothing keeps it current. Kai's idea: a PR opens an eval, the agent runs while the PR is open, and the approved PR goes through a queue that runs only what is deterministic.

## The setup, smallest possible

1. **While a PR is open** (the CHECK of PDCA): a fresh agent runs each frozen task from the rehearsal on the PR head, arm A with AGENTS.md only and arm B with the Skill. Each arm leaves a report in the shape the run record already uses. The observation (below) is posted on the PR as the evidence for review.
2. **After approval, in the merge queue:** only arm P runs, the package's own Cases on the composed state. GREEN merges; RED or UNKNOWN is ejected. No agent runs in the queue, because an agent run is not deterministic.
3. **Roles:** TESTS observes, CONTROLS judges, GUARDS wires. Nothing here lets one capability import another; the observation JSON is the contract.

## What TESTS owns here

- **REQ11:** given the key frozen in a run record and an arm's report, TESTS observes each row as GREEN (the report matches the key), RED (it differs) or UNKNOWN (the row is missing from the report).
- **REQ12:** the observation names the arm, agent, model, runtime and Skill digest from the run record and gives no verdict. It is versioned (`kaal-tests/eval@1`).
- Arm P needs nothing new: it is the observation C1 already makes of the package's Cases.

## What TESTS needs from others (blocks, no solution named)

- [B1](blocks/B1-judge-the-eval-observation.md), from a Judge: something that reads the observation and decides whether the PR check passes.
- [B2](blocks/B2-wire-the-pr-and-the-queue.md), from a Wirer: the PR check that starts the agent arms and posts the observation, and the merge-queue check that runs arm P only and ejects RED or UNKNOWN. Any loosening of the rules on main that this needs is stated there, not made here.
- [B3](blocks/B3-run-a-fresh-agent.md), from a Runtime provider: a fresh agent session that has only AGENTS.md (and the Skill in arm B), with the agent, model, runtime and digest recorded.

## What this Change contains

REQ11 and REQ12 with a target Case each, gaps G1 and G2 with their change Cases, and the blocks above with their change Cases. The Change is open while any block Case or gap Case is not GREEN. No DO, no wiring and no ruleset change are in this PLAN.

## Out of scope

C1 (the observer), the held C2 (the Skill's reading rules), any change to main's rules, and how the agent arms are paid for or scheduled.
