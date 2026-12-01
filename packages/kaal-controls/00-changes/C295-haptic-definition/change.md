# C295 change

## Reason

Kai (1 Dec): Controls owns HAPTIC. The model is Judge (how to judge: Ratchet, Drift, Routing, Assignment; A110, #3605), Act (AID, how to act: Approve, Inspect, Dispatch; #3600, Dispatch PLAN #3629) and HAPTIC (who can judge or act). Any Human, Agent or Program can perform any strategy, subject to the consumer's policy. HAPTIC keeps its maturity dimension.

Owner/CPO alignment on this PR (1 Dec): the table Judge / Actor (AID) / HAPTIC is right; preserve the full mnemonic Humans Agents Programs To Improve Control and its improvement intent; HAPTIC already exists, so recover its original definition from history before consolidating; this is consolidation, not invention; HAPTIC is a principle, not an authorization mechanism, so the proposed `decideActor` engine is removed.

Final Owner/CPO alignment (1 Dec): the families are Judge and Actor (AID), not Act. HAPTIC is a deliberately simplified progression: Human and Agent are not deterministically controllable, so Directive, Preventive, Detective and Corrective Controls govern their behaviour; deterministic Programs can embody controlled behaviour directly, subject to verification. Establish the principle first; no mandatory maturity field, no `decideActor` engine without demonstrated need.

## Recovered original

`de57240e` (2026-10-18, #197) added `payload/HAPTIC.md` to Controls: "Human < Agent < Program To Improve Controls", an escalation ladder for how a control is realized. Determinism rises up the ladder and that is all it orders; it establishes neither correctness, effectiveness nor authority. Moving up changes the mechanism, not the type or objective, and is an improvement only on evidence. Roles are VARISC's, not HAPTIC's. Shares only determinism with BASS. PREACH (Agents) runs the other way; HACKS is context. Controls 0.0.1 kept HAPTIC in its payload (`6e913e03`, Owner decision A, 2026-11-08), but it is not on `main` today: the file exists only in history and on `kaal/old/controls`. Other references (below) still cite it.

## PLAN

1. I70, F274 (original definition and actors), F275 (a principle, not an authorization mechanism), F276 (improvement and maturity intent), F277 (the package README states the model once), A233 (the consolidated definition, with the original recorded).
2. Cases: T2111, T2112 (the original kept and its origin commit real), T2113 (no authorization mechanism exists), T2114 are GREEN with the PLAN. T2115 (the README states the Judge / Actor / HAPTIC table and the full mnemonic) is RED and listed in `planned-red.json`.

## Reconciliation (other capabilities' own Changes; not edited here)

| Where | Owner | What to reconcile |
| --- | --- | --- |
| `engineering/controls/README.md` lines 57, 121, 172 | Engineering | "Mechanism level", "the ladder" and the reference row: consistent with the original; cite A233. |
| `packages/kaal-core/plan/registration/intent.md` line 29 | Core | PREACH as the reverse of "HAPTIC's ladder": cite A233; Core is not HAPTIC's owner. |
| `packages/kaal-controls/00-changes/C7-controls-semantics/retention.md` line 34 | Controls | Lists HAPTIC as not needed for the four types: still true; point to A233. |
| `packages/kaal-engineer-skill/payload/BASS.md` | Engineer Skill | Shares only determinism with HAPTIC; relate, do not merge. |
| Agents' PREACH Definition (`4ca0f4b0`, on `kaal/agents`) | Agents | Cites HAPTIC as Controls-owned; check after Agents lands on `main`. |

## DO

Not authorized. After CPO and Owner alignment: restore the Definition under Controls from `de57240e` (as a package document, the `main` payload layout having changed), add the README table; T2115 leaves `planned-red.json`. Reconciliation is each owner's Change.

## Open questions for Kai (answer in this PR)

1. Q1 answered (Judge / Actor (AID) / HAPTIC). Which wording is authoritative for the mnemonic: "Human < Agent < Program To Improve Controls" (original) or "Humans Agents Programs To Improve Control" (1 Dec)? A233 records both and treats the 1 Dec wording as the mnemonic, the original as its origin.
2. Answered (Owner): HAPTIC is a simplified conceptual maturity model (Human and Agent non-deterministic, Program deterministic); it is no technical taxonomy, and the judgement or action is classified, not its deployment mechanism. A233 states it and T2111 pins it.
3. (open) Maturity stays a description, not a per-Control field (engineering/controls README already says "mechanism level" in prose).

## Not here

No library, script, app, Control, WIRE, flag, ruleset, permission, promotion or ownership migration.
