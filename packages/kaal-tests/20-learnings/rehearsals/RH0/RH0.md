---
id: RH0
guid: ac2404cd-6742-4fb3-8740-b3521a11f8cf
status: observed
kind: rehearsal
---

# RH0 - Trial baseline: the kaal-tests skill against a plain agent

The baseline that later skill improvements are compared with. It was run informally, before the GUIDES eval method, so it has no frozen key and no blind judge.

## Question

Does an agent that has the kaal-tests skill do the task "what does each Case verify, and what is untested" better than an agent without it?

## Arms

- with the skill (the deployed kaal-tests skill)
- without the skill (a plain agent)

Each arm is one fresh sub-agent of the same model, given the same task on the same target (the PACKAGES collector).

## Task 2: classify a consumer's test files

A fresh agent starts from a consumer's AGENTS.md alone (with the installed skill in the skill arm), runs eight test files (`fixtures/consumer-tests`) and reports for each file GREEN, RED or UNKNOWN and whether the run is complete. The key is frozen in the run record before any run: a thrown error is UNKNOWN (RED is a failed assertion and nothing else), and a load failure, an early exit and an empty file are not complete.

## Outcome

- Task 1: the skill added nothing over a plain agent. See [runs/261204-01/run.json](runs/261204-01/run.json).
- Task 2, baseline [runs/261204-02/run.json](runs/261204-02/run.json): no observed difference. Both arms called the thrown error RED, and both called the empty file complete. The skill said nothing about either.
