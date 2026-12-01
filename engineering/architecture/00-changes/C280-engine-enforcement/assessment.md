# Assessment: existing architecture against the Engine Enforcement concept

Read: `packages/kaal-guard` 0.0.4 (README, `lib/`), `.kaal/config/guard/` and `STATIONS` in `packages/kaal-engineering/13-source/controls/stations.mjs`, all from main on 1 Dec; the Guard and Controls notes `guard/guard-vs-controls-gap.md`, `guard/interface-plan.md` and `architecture/apps-guard-controls-testing.md` (written 27 and 28 Nov, not re-verified against main except where stated); PLANs C277, C278 (#3585) and C279 (#3586). Live rulesets and repository variables were not read.

## What already fits

- **Guard depends on neither Controls nor Testing.** It runs a declared command and reads its exit status. The concept needs no package dependency, and this is the existing rule.
- **Controls takes its stations from its caller** (C58). Guard need not know Controls' vocabulary; the adopter names the stations.
- **Capabilities declare their controls with the owning capability**, and Controls reads the declarations. That is "Capabilities implement controls", without a dependency; Testing is one more capability.
- **Testing exits honestly and records observations**; Controls judges them. That is "Testing provides verification and detection, Controls realizes governance".
- **Review is already off the chain.** Approver and Inspector act through Hosting and are judged by Review and Release; no Guard step passes through Review.

## Gaps between Guard today and the common wiring engine

1. **Guard knows two surfaces, not stations.** A Guard declaration says `runs: [hook, ci]`. The stations (Developing, Integrating, Promoting, Publishing) are Controls' and Release's vocabulary, supplied by the caller. Nothing in Guard says at which station a check runs; the link is the workflow and ruleset behind `ci`.
2. **Actual wiring is not discoverable.** `kaal-guard verify` proves, per check, that a workflow job declares it. No read-only answer exists to "where is control X actually wired: which surface, station and aggregate". The planned `guard-report.json` records per-run results, not wiring. This is the main gap: without it, intended placement (Controls), observed operation (Testing records, STAMP Torn and Mute) and wiring cannot be compared, because one of the three is missing.
3. **One control at several stations has no shape.** A declaration is one file per check; `flags.json` is per control and place. The wiring listing needs station as a dimension and the control's id as the stable key, so the same control appearing at Developing and Promoting is one control with two wirings, not two checks.
4. **Testing is wired through Guard directly today.** (Ruled: a consumer target for when all three are mature, not a migration.) The interface plan (Kai, 27 Nov) says a test is a guard check and Guard may run testing commands, and C171 registers suites. The concept wires enforced testing through Controls: Testing, as one more capability, can contribute elements that Controls uses, and separately provides the engine (observation records, the detection machinery) that Controls uses. Testing stays usable alone. These differ; see the ruling below.
5. **Delivery reads are not yet from base.** Declarations other than `trusted` files are read from the candidate, and under `pull_request` the candidate supplies Guard's workflow (gap 7 of the gap note). The wiring listing is only trustworthy if read from base.
6. **No aggregate or single required name yet** (gaps 1 and 2 of the gap note), so "Guard wires Controls into the lifecycle" is true per check, not as one verdict. Carried, owned by Guard and Controls.
7. **Hook versus CI.** A local pass is not the delivery verdict (Kai, 27 Nov). The listing should say which surface is authoritative per station.

Not a gap: Review. The concept gives it no interface into Guard; the only existing contact is the Inspector-signed check. If Review is to validate the wiring itself (the declared set of stations and controls), that is a new interface and needs its own decision.

## Station vocabulary

| Source | Stations |
| --- | --- |
| Brief, this diagram | Developing, Integrating, Promoting, Publishing (conceptual delivery stations) |
| Repository `STATIONS` (`stations.mjs`, pinned equal in Release by T1896) | Developing, Collecting, Integrating, Hotfixing, Wiring, Promoting, Publishing (instance-level names) |
| PLAN #3585 | Developing, Hotfixing, Wiring, Promoting, Publishing, around a Promoting hub |

Owner/CPO ruling: no station change. The four conceptual stations and the seven instance-level names coexist; each perspective gets its home later, and nothing is reconciled by changing #3585 or renaming stations. Developing and Learning are lifecycle domains, independent of delivery stations. Kai's note that Collecting, Hotfixing and Wiring are Integrating branches (the Integrating ruleset covers `kaal/**`, `hotfix/**`, `wire/**`) is an instance-level observation and is not drawn.

## Rulings on the open questions (Owner/CPO review, 1 Dec)

1. **Stations:** as above, no change.
2. **Testing and Guard:** the agreed target consumer concept is enforced Testing through Controls into Guard once all three are sufficiently mature. No immediate migration and no package-contract restriction; Guard stays generic and Testing independently usable.
3. **Wiring discoverability:** a consumer need. Guard guards whatever it guards; no package implementation, interface or scheduled Change is assigned here.
4. **Review:** reviews whatever it reviews; no special Guard interface is implied. Cross-cutting validation remains the concept.
