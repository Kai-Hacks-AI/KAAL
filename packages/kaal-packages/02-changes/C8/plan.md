# PLAN - CHG8, PACKAGES ships and confirms the verified artifact

## Intent

PACKAGES owns Pick, Pack, Ship and Confirm. Pick and Pack exist. Ship and Confirm do not, so nothing PACKAGES produces can yet reach a destination, and the first real delivery, BOOTS 0.0.1-rc.0 on npmjs, has no supplier. This Change gives Ship and Confirm a body for [REQ4](../../11-requirements/req4.md) and [REQ5](../../11-requirements/req5.md). Ship submits exactly the artifact Pack verified to the destination's staging, automatically and only with explicit authorization, and ends there. Approval by the Owner at the destination boundary belongs to Confirm. Confirm retrieves the published artifact independently and verifies its version, integrity and availability. BOOTS 0.0.1-rc.0 is the first real run of the whole chain, and what each capability learns from it is the point, not only the package.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/G1-ship-gate.md) | There is no Ship. The skill tells an agent when to stop, but no delivery goes through a verified interface. | `kaal-packages ship <pack.json>` delivers exactly the Pack artifact, byte for byte, to one named destination and dist-tag, and only when the verified Pack record, an authorization that binds name, version, integrity, destination and dist-tag, the destination, the delivery mechanism and the evidence of its required protections are all present. A missing or failed prerequisite names itself, and the destination gets nothing. |
| [GAP2](gaps/G2-confirm-delivery.md) | There is no Confirm. Nobody observes what the destination serves. | `kaal-packages confirm <pack.json>` waits for the Owner's approval at the destination, which it observes and never gives, then retrieves the published artifact from the destination on its own, with no local artifact and no local cache, and compares name, version, integrity and dist-tag with the Pack record. It reports confirmed, or unconfirmed with the discrepancy, and an unreachable or not yet visible destination is UNKNOWN, never confirmed. |

## Verification

[TC4](../../11-requirements/T4-ship-gate.md) and [TC5](../../11-requirements/T5-confirm-delivery.md) are the enduring Cases of REQ4 and REQ5. They exist as described Cases today and become executable in the DO, beside their requirements, against a local trial destination (a directory) through the installed command only. The change Cases [TC22](gaps/G1-ship-gate.case.test.mjs) for GAP1 and [TC23](gaps/G2-confirm-delivery.case.test.mjs) for GAP2 are executable now and RED until the DO.

Both start from the Pack receipt, the output of `pack`, saved to a file. Ship and Confirm never repack and never read the Pick handoff. TC22 shows that Ship refuses, names the reason and leaves the destination empty for: no authorization, a missing or mismatched consumer policy, another delivery mechanism, missing, failed or out-of-scope protection evidence, an authorization for another name, version, integrity, destination or dist-tag, and an artifact modified after Pack even with a matching authorization. It shows that a matching authorization delivers exactly the Pack bytes and a dist-tag entry, and that a second delivery of the same version is refused and leaves the delivered bytes untouched. TC23 deletes the local artifact first, so Confirm is shown to observe the destination on its own. It confirms a delivery, names a wrong integrity, a wrong dist-tag and a wrong version separately, each without the others (the correct dist-tag is restored before the wrong-version scenario, so each finding is isolated), and reads an unreachable destination as UNKNOWN, never confirmed. UNKNOWN is an observation outcome, not a tool failure: the DO reports it distinctly (its own exit status, as SHARES does) from a discrepancy and from an error of the tool. The local disposable policy and protection fixtures only exercise the gate; they are never real publication authorization or evidence, and the decisions Ship takes derive from the Pack receipt, the authorization and the declared policy, never from incidental Git, GitHub or OS machinery (HOSTS abstracts that).

The interface shape (`ship` and `confirm` with `--destination` and `--dist-tag`, a destination directory holding `<name>-<version>.tgz` and `dist-tags.json`, a consumer policy file `{destination, mechanism, protections}`, a protection result file `{destination, protection, verified}`, an authorization file `{name, version, integrity, destination, distTag}`) is proposed so the Cases can be executable. The DO may reshape it inside the behavior stated here. The authorization file of the Cases is a trial stand-in. That authorization is authentic, from the Owner and not from an agent, is a product requirement of REQ4, and the mechanism that makes it so remains a CTO decision. These Cases do not weaken it and do not decide it.

## Split from the real publication

Kai (2026-12-05): this Change develops and verifies the delivery mechanism against a disposable destination, so it does not wait for release tag protection. The actual Ship authorization for a real destination, the first governed publication of BOOTS 0.0.1-rc.0, is the separate CHG10 (planned in its own collector), which release tag protection (its BLK1) blocks.

## Scope

PLAN only, with no DO until it lands. No npm publication happens in this Change and its Cases ship only to a local destination. Reaching npmjs is CHG10 and needs Kai's explicit go for the exact artifact. This Change gives that step its mechanism and its checks. It does not change Pick or Pack, does not choose the release tag convention and does not add a RELEASES dependency. The package identity of CHG9 is a separate Change, and Ship does not wait for it: it uses the version and integrity Pack already records.

## The first real run

BOOTS 0.0.1-rc.0 is the first package to go Pick, Pack, Ship, Confirm. Its Skill and `kaal` entry stay as agreed and its publication does not depend on BOOTS C5. The run is recorded as a rehearsal in the learnings of the capabilities that take part, so each can say what it lacked. That record is not a Case.

## Decisions for the CTO

1. **Authorization.** What an authorization record is, and how PACKAGES can know it came from the Owner and not from an agent. One option is that the destination enforces it (a protected GitHub environment with Trusted Publishing), so PACKAGES only checks that the binding it was given matches the Pack record.
2. **Delivery path to npmjs.** Whether Ship runs from a protected workflow, from the Owner's own machine, or both. The first publish of an unknown package may be a hand step.
3. **Protection evidence.** What proves the destination refuses to overwrite a published version, for npmjs and for a local trial destination.
4. **Release tag.** Whether Ship or Confirm creates or checks the Git tag. The protection itself is CHG10's BLK1.
5. **Confirm timing.** How long Confirm waits for a published version to become visible before it reports UNKNOWN.

## Amendment: Ship ends at staging, approval belongs to Confirm

Kai (2026-12-05, CPO handover): the steps are Pick, Pack, Ship and Confirm, and nothing else. Ship is automated and ends when the package is in the destination's staging, bound to the verified Pack receipt. The Owner's approval at the destination (for npmjs, the staged publish approval) belongs to Confirm, which then independently verifies identity, integrity and dist-tag. The local trial destination models this with a `staging/` folder: Ship writes the Pack bytes and a record bound to the receipt there and changes nothing else. The Owner's approval is played by the Cases at the destination (`11-requirements/fixtures/destination.mjs`), never by a KAAL command. TC22 shows that Ship stages exactly the Pack bytes, publishes and tags nothing and refuses an already staged or published version. TC23 adds that a staged package awaiting approval is UNKNOWN with its own status, and that Confirm approves nothing. The mechanism stays portable: the GitHub orchestration that comes later commissions this same Ship and Confirm. No real publication, WIRE or npmjs access is added.

## Amendment: the common command contract is a block

Kai and the CPO (2026-12-05): command semantics are not duplicated. Ship and Confirm report through the SHARES contract (CHG1, PLAN #3993): exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 execution failed, with the `kaal-shares/result@1` envelope carrying PACKAGES' own report unchanged. [BLK1](blocks/BLK1-shares-command-contract.md) states that need and [TC26](blocks/BLK1-shares-command-contract.case.test.mjs) reads the Observer report of the SHARES Cases for the exit codes and the envelope. It is UNKNOWN without a complete successful observation, never GREEN. This Change is BLOCKED as a whole until BLK1 is GREEN on main, and the DO then consumes the SHARES library with no local exit codes. TC23 therefore expects UNKNOWN for a staged package that awaits approval as exit 2, not a PACKAGES-own status.
