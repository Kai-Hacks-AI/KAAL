---
id: defect/RT3
format: 4L
reflects: [defect/C3]
---
Account of: I am the defect thread. I wrote the PLAN of C3 (#3499), its DO (#3509) and this retro, and I was asked to record and investigate two Engineering Defects meanwhile. This is my account only: I have not asked the CPO, Integrating, Engineering or Core what they lacked.

## Liked
- subject: the CPO's direction, that Case headers are authoritative and a stray `tests` field only reports
  keeps: it kept the Change to one rule and left the migration of the existing records, and any ratchet over them, with their owners and Controls.

## Learned
- subject: a PR opened on the same head branch as another PR shares its commit's check runs
  source: opening #3669 on the head of #3509 re-ran #3509's checks against `main`; those red runs then shadowed its own green ones, and re-running them replayed #3669's event, so only a push cleared them.
- subject: the Case runner of kaal-defect, like four other packages, runs in no lane
  source: engineering/D7; the DO's 12 passes were run by hand, and the CPO accepted that for this Change.

## Lacked
- subject: a rule that a thread's single permitted branch is free before the next PR from it is opened
  decision-point: opening a PR for D6 and D7 from the branch that still held the DO.
  cost: a mistaken PR, a day of red checks on #3509, a push that dropped an approval, and two review rounds.
  findable: no
  address: AGENTS.md
- subject: a way to see which runs belong to which PR event, not only to a commit
  decision-point: reading #3509's red checks and taking them for a freshness problem.
  cost: two wrong answers before the log showed `PR_NUMBER: 3669`.
  findable: yes
  address: Skill

## Longed For
- subject: a lane that runs every package that has a Case runner
  worked-anyway: the DO's evidence was run by hand and said so in `do.md`.

Decisions: none made, the owner decides.
