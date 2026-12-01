# C295 change

## Reason

Kai (1 Dec): Controls owns HAPTIC. The model has three parts. Judge is how to judge (Ratchet, Drift, Routing, Assignment; A110, #3605). Act (AID) is how to act (Approve, Inspect, Dispatch; #3600, Dispatch PLAN #3629). HAPTIC is who can judge or act: any Human, Agent or Program can perform any strategy, subject to the consumer's authorization policy. HAPTIC keeps its maturity dimension: moving towards deterministic program execution where appropriate, without removing human or agent participation.

Found by search (all packages and engineering/): the repo never expands or defines HAPTIC. It is only cited, in three places (see Reconciliation). Nothing imports it. This PLAN supplies the definition those citations lacked.

## PLAN

1. I70 (the model and what HAPTIC is not), F274 (the definition: three actor kinds, strategy-neutral), F275 (an actor kind never authorizes; the consumer's policy does; UNKNOWN never authorizes), F276 (the maturity dimension), F277 (the Controls package states the model, once), A233 (the definition and relations record).
2. Cases: T2111 (A233 record), T2114 (maturity record) are GREEN with the PLAN. T2112 (`decideActor`, policy decides, kind alone never), T2113 (any kind can be named for any strategy of both families) and T2115 (the package README states the Judge / Act / HAPTIC table) are RED now and listed in `planned-red.json`.

## Reconciliation (other capabilities' own Changes; not edited here)

| Where | Owner | What to reconcile |
| --- | --- | --- |
| `engineering/controls/README.md` lines 57, 121, 172 | Engineering | Uses "mechanism level" and "the ladder" and lists HAPTIC as a semantic reference. Consistent with the maturity dimension; should cite A233 and use its terms. |
| `packages/kaal-core/plan/registration/intent.md` line 29 | Core | Calls PREACH the reverse of "HAPTIC's ladder". Should cite A233 for the ladder. Core is not HAPTIC's owner. |
| `packages/kaal-controls/00-changes/C7-controls-semantics/retention.md` line 34 | Controls | "Not needed for the four types": still true; a DO note can point to A233. |
| `packages/kaal-engineer-skill/payload/BASS.md` | Skill/Engineering | BASS (Bare < Agent < Skill < Script) is a realization ladder for agent work, near the maturity dimension but not the same; relate, do not merge. |

## DO

Not authorized by this PLAN. After CPO and Owner alignment: `skills/kaal-controls/scripts/haptic.mjs` (`decideActor`, pure) and the README table; T2112, T2113 and T2115 leave `planned-red.json`. Reconciling the rows above is each owner's Change.

## Open questions for Kai (answer in this PR)

1. Should the table read Judge / Act / HAPTIC (the 1 Dec names), instead of "Control strategies / AID / HAPTIC"? This PLAN uses Judge / Act / HAPTIC.
2. Is "Program" meant to include a script, an app (Approver, Inspector, Dispatcher) and a CI job alike? This PLAN says yes: Program is any deterministic executor.
3. Should the maturity dimension be a recorded attribute per Control (today's "mechanism level" in engineering/controls/README.md) or stay a description? This PLAN keeps it a description, not a field.

## Not here

No library, app, Control, WIRE, flag, ruleset, permission, promotion or ownership migration.
