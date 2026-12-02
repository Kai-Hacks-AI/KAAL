# @kaihacksai/kaal-controls

KAAL Controls: the semantics of directive, preventive, detective and corrective controls. This first slice is a candidate Agent Skill and the scenarios that show an agent using it. It is not published, not deployed where agents discover skills, and not part of the workspaces.

```
skills/kaal-controls/SKILL.md   the candidate Agent Skill
00-changes/ 01-intent/ 02-requirements/ 03-architecture/   the Change that introduces it, traced Intent to Cases
```

What it teaches: what each of the four types is for, how they cooperate while staying independent, and how far a claim about a control may go. Testing owns verification, validation and findings, and the Skill cites it.

## The model

| Concept | Responsibility |
| --- | --- |
| Judge | How to judge: Ratchet, Drift, Routing, Assignment |
| Actor | How to act (AID): Approve, Inspect, Dispatch |
| HAPTIC | Who can judge or act: Human, Agent, Program, "Human < Agent < Program To Improve Controls". A principle, not an authorization mechanism. See `skills/kaal-controls/references/haptic.md` |

## License

MIT. See `LICENSE`.
