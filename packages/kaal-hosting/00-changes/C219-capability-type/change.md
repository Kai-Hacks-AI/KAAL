# C219 change

## From

Hosting's registry Node says it is a KAAL Extension, and so do its README, package description, Agent file, Skill and requirement F52. When core/C51 lands the Extension is no kind of KAAL any more and its Definition id resolves to nothing, so Core can no longer read Hosting's Node, and Hosting's own Cases fail against Core's DO.

## To

1. **The Node is a KAAL Capability.** `kaal/Hosting.md` is typed by `KAAL Capability`, and its `type.id` is the SHA-256 of the exact bytes of Core's KAAL Capability Definition (`56fe97bf…cf02e`). `name: Hosting` and the body do not change. The type is Capability and not Exchange: an Exchange records the handovers between Capabilities and lies across them, and Hosting is one Capability, a responsibility that overlaps no other's. (hosting/F52, reworded)
2. **No Extension left that names Hosting.** `README.md`, the `package.json` description, `05-src/AGENTS.md`, `SKILL.md`, `references/operations.md`, the comment of `contribution()`, the Intent I1 text, F52, `kaal/core/README.md` and `kaal/core/register.md` say that Hosting is a Capability, or "the Hosting Node" where the type need not be named. The package's behaviour, exports and the name `contribution()` do not change. Nothing says Extension for what Core now calls Exchange or Capability.
3. **The Cases that name the old type follow.** The F52 Case and T70 change their assertions on the type name, and T70 its expected owner kind (`extension` becomes `capability`, as Core's register kind of its row), and nothing else. Both are named here, in the PLAN, because a Case that changes during a DO would hold it. T70 stays dormant (no claim file exists) and is not made to run here.
4. **One new Case judges Hosting alone, over every shipped file.** hosting/T1894 builds the package and reads what ships: `dist/kaal/Hosting.md` is typed `KAAL Capability` with a 64-digit id, and the old Extension Definition id and the type name `KAAL Extension` appear in **no** file of `dist` (the Node, the docs, the README, the Skill, the shipped Cases, the Agent file, every one). It is RED today and reads no other package. The DO delivers it as a package-check Case that scans the installed package, so it also runs where the package is used. (hosting/F52)
5. **The cross-product Case is Engineering's (CPO, D3).** That Hosting's type id equals the SHA-256 of the exact bytes of Core's KAAL Capability Definition reads two packages, so it is an Engineering Case (Core gave it T1888). Hosting does not read Core's Definition, and Core stays no dependency of Hosting (D12). Until Engineering's Case exists, the id Hosting carries is the one Core's Definition has on `main`, shown in the baseline.

## Because

core/C51 lands one aligned set: Core's retype, Hosting's Node, and Engineering's redelivery. Core accepts only the new id, with no interim acceptance, so the retype and C51 must land together; the collector waits for that. A minimal, mechanical Change keeps the set small.

## FAR (because of Features we have to Accept Regression)

1. Regression: all Cases of Hosting (T1 to T1858) stay GREEN; every export and its behaviour is unchanged; `contribution()` still resolves exactly `{ "Hosting.md": … }` (the F52 Case keeps this assertion); the bytes of the Node change in the type name and id only, and the DO shows that diff.
2. Accept list: the F52 Case and T70 change the type assertions (item 3). Until core/C51 is on `main` the old id still exists there, so the Cases are judged against the Core of this collector's set, and the cross-product equality with Core's Definition is Engineering's Case.
3. Feature Case, RED today: `retype.red.mjs`, which the DO makes a delivered package-check Case unchanged:
   - hosting/T1894: Hosting's Node is typed `KAAL Capability` with a 64-digit id, and neither the old Extension id nor `KAAL Extension` appears in any file of `dist`. The needles are built from parts in the Case so the Case does not hold them itself.

## Not in this Change

Core's own retype, Testing's attribution kinds and Engineering's redelivery (their Changes). Any promotion to `main` before the set is ready, any WIRE, publication, version bump or export change. The layout move of `kaal/` (hosting/C217). A claim file for Hosting.

## Questions

1. Core to confirm in review that Capability is the type (Core's plan and the Owner say so; this PLAN states why).
2. When Core's Change defines the kind of the register row for a Capability Node, T70's expected owner kind must match it; this PLAN says `capability` and the DO checks it against Core's DO.

## DO

Not authorized before this PLAN is approved. Then: the Node's type name and id, the words of item 2, F52 and the Intent text, the two Cases of item 3, T1894 as a delivered package-check Case (`04-test/package-check`, with its row in `testing.md`), and the id of the Extension Definition shown absent from `dist`.

## ACT

The retrospective, in the ACT template's chapters, after the DO.
