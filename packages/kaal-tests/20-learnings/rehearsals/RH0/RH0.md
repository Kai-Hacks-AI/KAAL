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

## Outcome

The skill added nothing over a plain agent. See [runs/261204-01/run.json](runs/261204-01/run.json).
