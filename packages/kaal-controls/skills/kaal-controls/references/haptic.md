# HAPTIC: Human < Agent < Program To Improve Controls

HAPTIC is the principle for who judges or acts and how that matures. It was first defined in Controls on 2026-10-18 and is consolidated here, with Controls as its owner. Other capabilities cite this page and do not restate it.

| Concept | Responsibility |
| --- | --- |
| Judge (Ratchet, Drift, Routing, Assignment) | How to judge |
| Actor (AID: Approve, Inspect, Dispatch) | How to act |
| HAPTIC (Human, Agent, Program) | Who can judge or act, and how it matures |

## The ladder

- **Human**: a person performs the control, such as a review or a manual check.
- **Agent**: an Agent performs the control, guided by instructions.
- **Program**: a program performs the control, the same way on every run.

HAPTIC is a deliberately simplified conceptual model. Human and Agent are not deterministic. Program is. Human to Agent to Program is the direction towards determinism. Technically an agent is a program and a program can be non-deterministic; HAPTIC does not become a technical taxonomy. Classify the actual judgement or action, never the deployment mechanism around it.

## What it asks

- Human and Agent are not deterministically controllable, so Directive, Preventive, Detective and Corrective Controls govern their behaviour.
- A deterministic Program can embody controlled behaviour directly, subject to verification of its correctness.
- Determinism orders the ladder and nothing else. It establishes neither correctness, effectiveness nor authority: a program repeats a flawed check as faithfully as a sound one, and some controls, such as a judgement of whether a change is right, stay with a person because they rest on judgement.
- Moving a control up changes its mechanism, not its type or objective. It is an improvement only when evidence shows the objective is achieved at least as well as before. Human and Agent participation is never removed by moving up.
- Any Human, Agent or Program can perform any strategy of either family. The consumer's policy, composition and wiring decide who may, outside HAPTIC. The kind alone never authorizes, and UNKNOWN never authorizes.

## What it is not

HAPTIC is a principle. It is not an authorization mechanism, a registry or a maturity field: none is introduced without a demonstrated consumer need and its own Change. Who proposes or signs off a change is a role of the activity (VARISC), not part of HAPTIC. Controls executes nothing at any level.

## Related, not the same

- BASS (Bare < Agent < Skill < Script, Engineer Skill) shares only increasing determinism, applied to how an Agent's own work is realized.
- PREACH (Agents) runs the other way: a program that cannot legitimately resolve an ambiguity reports it and an Agent consults a human.
- HACKS is context only.
