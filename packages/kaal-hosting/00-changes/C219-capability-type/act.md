# C219 ACT: retrospective (4L)

Written by the agent that carried the Change.

## Liked

- The retype was small and mechanical: one Node, the words that named Hosting an Extension, two Cases that named the type, and one new Case. No export, behaviour or shipped byte outside those changed.
- The CPO's amendment made the Case better. T1894 first read Core's Definition from the repository; it now judges Hosting alone, over every file of `dist`, and runs on the installed package. Hosting reads no other package, which keeps Core a non-dependency (D12).
- Building the needles of the old type from parts, so the Case that forbids the old id does not carry it, kept the scan honest without an exclusion list.

## Learned

- Ask which package a Case belongs to before writing it. A Case that reads two packages is Engineering's under D3; that took a hold and an amendment, and the id T1888 went to Engineering and T1894 to Hosting.
- "Shipped" means what `dist` holds, not one file. A promise about absence has to scan the whole shipped tree, or the old name survives in a README, a Skill or a shipped Case.
- Ids can clash across threads when a fetch is stale. Core gave T1885 and then took it back; the PLAN was renamed before the push, so nothing needed a history rewrite.
- A branch rule that allows one head branch means two Changes cannot be open at once. Sequencing C219 after the layout PLAN merged was the clean way, and the branch restarted from the collector without a force push.
- T70 is dormant: it reads an `ownership.kaal.json` that Hosting does not carry and is not in `test:publisher`. It was retyped so it does not lie, and not made to run.

## Lacked

- Core's C51 on `main`: until it lands the old Definition still exists there, and nothing can show the whole set working. Engineering's cross-product Case (T1888) is the check that Hosting's id equals the hash of Core's Definition; it does not exist yet.
- A run of the installed-package loop on Node 24 locally; CI is the first run on it.

## Longed For

- Core's registry reading the Node by its type name and id as one check, so a retype cannot drift from the Definition.
- A claim file for Hosting (`ownership.kaal.json`), so T70 can run, if Core wants one.

## Follow-ups

- D11 delivery: after the check 4 WIRE the net content is re-landed on `kaal/core/exchange`, one PR per Change, with the same ids (C219, T1894) and the body "same content as #3277 and #3290, re-landed for one combined promotion". This collector is not promoted, and Kai deletes it afterwards.
- Engineering's Case T1888 (Hosting's Node id equals the hash of Core's Capability Definition), in its redelivery set.
- Hosting's layout migration (hosting/C217) follows and moves the retyped Node (`kaal/` to its new home).
- No WIRE, flag, publication, version bump or claim file is authorized by this Change.
