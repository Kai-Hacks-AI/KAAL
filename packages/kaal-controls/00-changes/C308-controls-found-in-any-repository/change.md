# C308 change

## Reason

The Owner decided on #2140 (controls/C19, 20 Nov): harvest it into a fresh Change on current main. The CPO's comments: reusable library discovery, parsing and assessment with the Skill and agent-assisting scripts consuming it; an executable portability Case and the agent trial on a consumer repository without KAAL objects within this Change, not deferred; Core Exchange and C16 assumptions reconciled with current state; consumer-defined stations, neutral inputs and Controls' ownership of its semantics preserved.

## Coverage of #2140 (what carries over, what changes, what is dropped)

| C19 requirement or Case | Successor | What changed |
| --- | --- | --- |
| F32.1, T1102: Intent as `has` or `intent`, `intentForm` | F295.1, T2171 | Kept. A missing form keeps the problem on `has` so T471 is unchanged. |
| F32.2, T1103: a station is any name of letters, digits and hyphens | F295.2, T2172 | Kept, plus the consumer's own list as `{ stations }`, which Engineering already passes (engineering/F250). The library holds no list, and the options reach `registryAt` and `checkControls`. |
| F32.3, T1104: Cases handed in as links | F295.3, T2173 | Kept. Bad links make the controls invalid, never an empty set of Cases. |
| F32.6, T1105: the state line says which control and of what type | F296.2, T2174 | The line starts with id, title and type. |
| A repository with none of KAAL's vocabulary (a later slice in C19) | F296, T2174 | Pulled into this Change as an executable Case. |
| F32.4: the discovery reference, judged by trial, not by a Case | F297.1, T2175 and the trial | The guide is checked by a Case. The trial (protocol, rubric, fixture) is part of this Change, run in the DO, and its result recorded as it is. |
| F32.5: `exchanges.md`, the seeks through Core's Exchange | none | Not carried: core/C51 is not on main. The guide states each need with a fallback that works alone, and the Exchange seeks follow in their own Change once Core's Exchange is on main. |
| C16 state line dependency | none | On main. |
| Cases adapted: T920 | F295.4 | T920 hands in the consumer's list, so its assertions hold. T471 is unchanged. |

## PLAN

1. Record I78, F295, F296, F297, A243 and the Cases T2171 to T2175, plain `.test.mjs`, RED now. Amend T920 (it passes `{ stations: STATIONS }`, GREEN before and after). Add the trial: `trial/protocol.md`, `trial/rubric.md`, `trial/consumer-repo/`.
2. Proof before the PLAN: all five Cases are GREEN against a scratch copy of the DO, the whole package suite stays GREEN with it, and 38 mutations (each rule of the finder, each option, the registry and the check passing the options on, the state line, each statement of the guide and of `declaring-controls.md`, `SKILL.md` naming the guide, the fixture, the rubric, the protocol) are each caught.
3. `planned-red.json` lists T2171 to T2175.

## DO

Authorised by this PLAN once approved, in its collector: `scripts/lib/find-controls.mjs` (the Intent forms, the options `{ stations, links }`, the recovery text), `scripts/lib/registry.mjs` and `scripts/lib/check-controls.mjs` (the options), `scripts/lib/evidence.mjs` (the state line), `references/declaring-controls.md` and the new `references/discovering-controls.md`. Entries leave `planned-red.json` as each Case turns GREEN. Then the trial is run as `trial/protocol.md` says, and `trial/result.md` records each run, its judgement and the date as they are. Evidence in `change.md`: the package lane GREEN, `SKILL.md` unchanged (595 words), and Engineering's lane over the tree with no finding.

## Neighbours

controls/C307 (the criterion) also amends `find-controls.mjs` (a directive's evidence). The two DOs touch different lines; the one that lands second adapts.

## After this Change (not here)

- The Exchange seeks, when core/C51 is on main.
- Realization of a control in any shape, the thin-control rule, chains of detections and the note on enablers: the later slices of C19, each its own Change.
- The offers of other capabilities (Release's stations, Testing's links, whoever keeps the Intents) are theirs.
- Closing #2140 is the Owner's call once this successor has shown the coverage above.

## Not here

Any change to the objects of controls (id shape, types, states, evidence kinds), a script, an Exchange, a workflow, WIRE, flag, ruleset, promotion or publish.
