# C306 change

## Reason

The Owner authorised the Ratchet Judge PLAN (2 Dec, second review pass), after Routing (C298). Judgement must be reusable and deterministic, independent of KAAL-specific evidence collection, composition and enforcement. The judges are on main (F38, F211, F213, F256, F262) and `modes.md` says what a ratchet is, but nothing tells a consumer how to adopt it: which activities to build, which Controls guard them, who owns what. An agent in a capability cannot yet build a working ratchet from the Skill alone, and nothing records that the judges stand alone.

## PLAN

1. Record I76, F289, F290, A241 and the Cases T2162 to T2165, plain `.test.mjs`, RED now.
   - T2162 holds the new `references/ratchet.md`: the three activities in order, said to be activities and not controls, and the four Controls that guard them (Complete findings, Ratchet gate, Allowance step, Spent audit), each with its type, risk, evidence and verdict, and the named judges each uses.
   - T2163 holds who owns what and the setup-agnostic wording: the library owns the judges and the guidance, the consumer owns the check, its finding names, the evidence, where the baseline lives, the composition and the enforcement, and platform mechanics come through the hosting layer. The reference names no capability, record, control, path or platform.
   - T2164 holds the neighbours and the independence: `adapter.md` points to `ratchet.md`, SKILL.md does not name it, and the four judge files import only `./ratchet.mjs`, use no `node:` module, read no file and name no platform, and keep their exports.
   - T2165 holds the standalone and UNKNOWN wording: Ratchet is independent of Routing and every other strategy and prescribes none, an incomplete scan is UNKNOWN and never an empty list, UNKNOWN never becomes a pass or a verified empty result, only the `next` baseline of a pass is stored, and the Spent audit reports and blocks nothing.
   - All four run GREEN against a scratch copy of the DO text, and mutations of each statement above are caught.
2. `planned-red.json` lists T2162 to T2165. No script, workflow, flag or ruleset change.

## Amendment 1 (2 Dec): placement, library and helpers, adoptability

The CPO asked on #3713 (2 Dec) to reconcile the placement of the Ratchet Judge under `scripts/lib` with the library journey, to distinguish library from executable helpers, and to validate agent adoptability through practical adoption coordinated with C140 (#2465, now #3716), not by a second trial. Guidance content and independence Cases are necessary and do not alone show adoptability.

1. **Placement.** The four judges are libraries (no command line, nothing executable), but sit directly in `scripts/`, while the scripts layout puts libraries in `scripts/lib/` (`lib/judge-mode.mjs` already imports `../ratchet.mjs`). F290 item 3 and A241 say so. Moving them is a Change of the Controls Library by itself, with the old paths left as re-export shims until callers move; it is not here and this Change neither does it nor blocks it. T2164 finds each module at `scripts/lib/` or in `scripts/` and holds the same statements of both, so it stays GREEN across the move (proved with the four copied into `lib/`).
2. **Library and helpers.** The guide has a section "Library and helpers": the library is the pure judge modules, a helper is an executable of the consumer that runs the check, reads through the hosting layer, calls the library and acts, and the guide asks for no helper. F289 item 7, T2163.
3. **The call.** The sequence shows how to call `judgeMode` (`mode`, `findings`, `baseline`, `previous`; answers `verdict`, `reasons`, `next`), because an agent cannot apply the judge without it. T2162. This is also what C140's P4 task needs, and the library path it is given is `lib/judge-mode.mjs`.
4. **Adoptability.** F289 item 8: no trial here. C140's P4 (Cases T2209 to T2211) applies the library's judge with the Skill and without it and decides by running the gate. The guide says following it is shown by running a gate, never by its text. The C306 DO lands before the C140 DO (F298.6). Until T2211 is GREEN the readiness row of Ratchet stays at Library, and it is not Proven.
5. Proof: T2162 to T2165 RED (the guide absent), GREEN against the scratch DO, each new statement caught under mutation.

## DO

Authorised by this PLAN once approved, in its collector: the new `references/ratchet.md` and one pointer line in `references/adapter.md`. Entries leave `planned-red.json` as each Case turns GREEN. Evidence in `change.md`: the package lane GREEN, the four judge files unchanged, and the diff holding Markdown and Change files only.

## After this Change (not here)

- The npmjs readiness row of Ratchet (`readiness.md`, with C304) moves in the same pull request as the Change that moves it: it is Self-adopted only when a capability's own Change adopts it, not by this guidance. If C304 is not on main when this DO lands, the row is updated by the first Change that lands after both.
- The capability that owns the check raises its own Change. A helper script for agents follows only if a consumer demonstrates the need.
- Drift and Assignment stay queued, by demand.

## Not here

Any change to a judge, a helper script, a scanner, a baseline, a lane, a workflow, WIRE, flag, ruleset, promotion or publish, and any change to the Ratchet adopted in KAAL's own repository.
