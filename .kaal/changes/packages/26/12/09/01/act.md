# ACT - PACKAGES in TypeScript, built by its own declared build (CHG25)

This retrospective covers the PLAN [#4459](https://github.com/Kai-Hacks-AI/KAAL/pull/4459) with amendments [#4535](https://github.com/Kai-Hacks-AI/KAAL/pull/4535) and [#4546](https://github.com/Kai-Hacks-AI/KAAL/pull/4546), the baseline merge [#4529](https://github.com/Kai-Hacks-AI/KAAL/pull/4529) and the DO [#4548](https://github.com/Kai-Hacks-AI/KAAL/pull/4548), on the collector `kaal/engineering/kaal-packages-chg25`.

## Liked

The move was a redo with no change of behaviour, and the evidence says so. Pick and Pack give identical verdict, content digest and tarball integrity before and after for SHARES main, SHARES #4358, the HOSTS branch and GUIDES main (`/mnt/project-files/packages/chg25/`). The whole suite passes, 74 of 74 tests. Node 24 runs the TypeScript source directly, so there was no seed tarball: Pick builds PACKAGES from its source, the built package builds it again to the same content (TC58, and TC67 as the enduring Case for REQ21), and the artifact holds JavaScript and no TypeScript implementation source. Engineering's CHG29 need became a documented procedure (`14-operations/run-from-checkout.md`, GAP4, TC66).

## Learned

- Running the built package showed two things the source tree hid. The built single-Skill package carries its toolchain inside the Skill and no longer lists it in its manifest, so the tool must find its package root and its pins from there. And a bundled dependency's own libraries (`undici-types` for `@types/node`) must travel with it, as npm does. Both are fixed in the DO without changing any output.
- The toolchain pin check had to survive the relocation: TC8 and TC10 caught a first version that took the installed version as the pin.
- Two existing Cases, TC30 and TC6, read the shape of the installed tool. Changing them needed a PLAN amendment (#4546), found only when the suite ran. A first run of the whole suite on a converted tree is the place to look for such Cases early.
- Pack identifies the running installation with `npm pack`, so it runs from the built command, not from source. The procedure says so.

## Lacked

- SHARES declarations. A local stopgap (`shares-stopgap.d.ts`) stays until SHARES ships its own and PACKAGES compiles against them (BLK1 remains open).
- The workflows still call the `.mjs` paths of the old layout. Engineering's CHG29 (`packages-tool.sh`) covers that, and its DO and WIRE need Owner's go. Promotion of CHG25 waits for it.
- A prepared tool tarball made once per run: the `prepare packages` row is Engineering's.

## Longed For

Step 4, the SHARES contract on every command, and step 5, `verify self`, case labels and the workflow bridge, both of which build on this TypeScript source.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No npmjs publication, ruleset, permission or WIRE was done or authorized.
