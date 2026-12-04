# PLAN - kaal-tests Skill states how to read an outcome

## Why

The eval baseline of 4 December ([RH0 run 261204-02](../../20-learnings/rehearsals/RH0/runs/261204-02/run.json)) gave an agent eight consumer test files. With the Skill on main and without it, the agent classified a thrown error as RED, where REQ2 says UNKNOWN, and called an empty file complete. The Skill on main only says to run one file and report what the command shows. It states no rule for either, so it added nothing.

## Move: current to intended

Current truth: `skills/kaal-tests/SKILL.md` on main runs one file and says nothing about how to read the result. Intended truth: it states the reading rules REQ2 and REQ3 set, so a guided agent reads the same output correctly. This is a small Change on the current Skill. It does not wait for C1 and it removes none of C1's blocks. C1 carries the Skill into `13-source/skill` later, rules included.

## What this Change contains

- [gaps/G1-skill-states-the-reading-rules.md](gaps/G1-skill-states-the-reading-rules.md) with its change Case. The Case reads the retained eval run: with the Skill, the agent matches the key frozen in the baseline for every file, and the run names the Skill version it used by digest. It is RED today because the re-run does not exist yet.
- The DO edits `SKILL.md` only (the REQ2 and REQ3 rules), then re-runs the same frozen task with fresh agents, both arms, and retains the run as `runs/261204-03`.

## Verification

The criterion is the agent's reading, not the Skill's wording: the Case checks the observed report against the frozen key, never the text of `SKILL.md`. One run per arm is exploratory. It shows the baseline's two misreadings gone or not, and it claims nothing more.

## Out of scope

Discovery, the tracer and the report schema (C1). The `scripts/` wrapper and everything outside `SKILL.md`. No change to C1, its blocks or its gaps.
