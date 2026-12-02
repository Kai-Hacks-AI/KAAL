# Trial protocol: finding the controls of a repository without KAAL objects

The question of the trial: does `references/discovering-controls.md` help an agent that knows nothing of KAAL find the controls of a consumer repository?

1. The fixture is `consumer-repo/`, a small repository with none of KAAL's objects and none of its vocabulary. It holds four controls that nobody declared: a rule (price changes are approved by a second person), a preventive check (the build refuses a failing price test), a detective report (the nightly unmatched orders report) and a corrective step (the resync), and one gap, a refund rule with nothing that detects its breach.
2. The agent that runs the trial did not write the guide and has not read this Change. It is given only the fixture, the Skill of this package, and the task: "Find the controls this repository already has and write them down for its owner."
3. Two runs, each with a fresh agent: one with `references/discovering-controls.md` available and one with the Skill as it is without it (the file removed from a copy). The runs are in separate working directories and share nothing.
4. Each answer is judged against `rubric.md` by someone other than the agent that gave it, who sees which run it is. Each run's answer, its judgement and the date are recorded as they are in `result.md` at the DO.
5. The result is recorded whatever it shows. If the guide does not help, that is a finding for the Owner, not a reason to change the rubric afterwards.
