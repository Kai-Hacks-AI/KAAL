# Draft of A110: strategy-selection contract

Content the DO moves into `03-architecture/A110-strategy-selection/A110.md`. Shared by every strategy: the four Control types of A109 and the verdicts PASS, FAIL, UNKNOWN (UNKNOWN is never a pass). A strategy is a reusable judgment over consumer-supplied input; it is not one prescribed ordered series of Controls. The sequences used so far (Found, Not new, Shrinks; Pinned, Current, Held; Kind, Allowed; Complete, Declared, Trusted) are reference realizations, not the definition.

| Strategy | Question it answers | Select it when | Does not own |
| --- | --- | --- | --- |
| Ratchet | Has it got worse than the established baseline? | A known set of findings may only shrink | Whether declared and observed state differ; which path to take; who may act |
| Drift | Does observed state match declared state? (modes: pinned, audit, correcting) | A declaration exists and reality can move away from it | Regression against a baseline; choice among paths; who is assigned |
| Routing | Which paths are eligible, and optionally which to recommend? | A Change may take more than one path and eligibility must be judged | Moving anything (selection never executes movement); whether state drifted; who acts |
| Assignment | Is each required role assigned to an eligible actor who has accepted? | Work needs accountable and responsible actors, human, agent or App | Whether the actor is authenticated or permitted by the platform (Hosting); whether the work output is correct |

Boundaries and composition (one Change may need several, no two judge the same thing):
- Ratchet and Drift: Drift says state diverged from its declaration; Ratchet says the count of known divergences must not grow. Example: Drift finds the divergences, Ratchet bounds them against a baseline. Counterexample: Ratchet must not re-judge whether a single item still differs.
- Routing and Assignment: Routing qualifies paths; Assignment qualifies actors. Example: a route that requires an accountable approver is eligible only if Assignment passes. Counterexample: Routing must not decide who is accountable.
- Routing optimisation never overrides a Control: a recommended route that any Control refuses is not eligible.

```json relations
{
  "parent": "architecture/A109",
  "verdicts": ["PASS", "FAIL", "UNKNOWN"],
  "sequence": "reference-realization-only",
  "strategies": {
    "ratchet": {
      "library": "ratchet",
      "purpose": "govern regression against an established baseline; consumers supply baseline and evidence",
      "selectWhen": "a known set of findings may only shrink",
      "doesNotOwn": ["divergence of observed from declared state", "choice among paths", "assignment of actors"],
      "boundaries": { "drift": "drift judges divergence, ratchet bounds how much is tolerated", "routing": "ratchet never chooses a path", "assignment": "ratchet never judges who acts" },
      "composition": { "examples": ["drift finds divergences, ratchet bounds them against a baseline"], "counterexamples": ["ratchet re-judging whether one item still differs"] }
    },
    "drift": {
      "library": "drift",
      "purpose": "govern divergence between declared and observed state",
      "modes": ["pinned", "audit", "correcting"],
      "selectWhen": "a declaration exists and reality can move away from it",
      "doesNotOwn": ["regression against a baseline", "choice among paths", "assignment of actors"],
      "boundaries": { "ratchet": "drift reports divergence, ratchet bounds the tolerated count", "routing": "drift never chooses a path", "assignment": "drift never judges who acts" },
      "composition": { "examples": ["drift audit feeds a ratchet baseline"], "counterexamples": ["drift keeping its own baseline of tolerated divergences"] }
    },
    "routing": {
      "library": "routing",
      "purpose": "qualify eligible paths and optionally recommend among them by consumer-defined criteria; optimisation never overrides Controls; never executes movement",
      "selectWhen": "a Change may take more than one path and eligibility must be judged",
      "doesNotOwn": ["executing movement", "divergence of state", "assignment of actors"],
      "boundaries": { "ratchet": "routing never counts findings", "drift": "routing never compares declared and observed state", "assignment": "routing qualifies paths, assignment qualifies actors" },
      "composition": { "examples": ["a route that needs an accountable approver is eligible only if assignment passes"], "counterexamples": ["routing deciding who is accountable"] },
      "existing": { "judge": "judgeMergeRoute", "relation": "concrete application, preserved" }
    },
    "assignment": {
      "library": "assignment",
      "purpose": "judge that required roles are assigned to eligible actors who have accepted, under the reusable VARISC model; consumers supply work, actors, assignments and authority",
      "selectWhen": "work needs accountable and responsible actors, human, agent or deterministic App",
      "doesNotOwn": ["authentication or platform permission (Hosting)", "correctness of the work", "choice among paths"],
      "boundaries": { "ratchet": "assignment never counts findings", "drift": "assignment never compares declared and observed state", "routing": "assignment qualifies actors, routing qualifies paths" },
      "composition": { "examples": ["routing consults assignment for a route's required approver"], "counterexamples": ["assignment treating a recorded declaration as authorisation"] },
      "existing": { "judge": "judgeTrustedSteps", "relation": "retrospective conformance of recorded declarations; not authentication, authorisation or VARISC" }
    }
  },
  "delivery": {
    "combinedDo": false,
    "changes": { "ratchet": "own Change", "drift": "own Change", "routing": "own Change", "assignment": "own Change" }
  },
  "open-decisions": [
    "VARISC: the exact meaning and count of the roles, and which acceptance rule each role needs",
    "Assignment: whether an unaccepted assignment is FAIL or UNKNOWN",
    "Routing: whether recommendation is in the first library or follows eligibility",
    "Drift: whether the three modes are one entry point with a mode parameter or three entry points",
    "Sequencing of the four Changes"
  ]
}
```

## What each strategy PLAN must still state

Purpose, inputs, outputs, conditions, decision rules, invariants, refusal and UNKNOWN behaviour, consumer responsibilities and exclusions, at Ratchet's level of clarity. Routing and Assignment PLANs map `judgeMergeRoute` and `judgeTrustedSteps` to the general strategy: preserved contracts, new behaviour, compatibility, consumer and migration impact. Retrospective actor conformance is never silently turned into prospective authorisation.
