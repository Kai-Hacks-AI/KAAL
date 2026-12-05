# PLAN - CHG8, PACKAGES ships and confirms the verified artifact

## Intent

PACKAGES owns Pick, Pack, Ship and Confirm. Pick and Pack exist. Ship and Confirm do not, so nothing PACKAGES produces can yet reach a destination, and the first real delivery, BOOTS 0.0.1-rc.0 on npmjs, has no supplier. This Change gives Ship and Confirm a body for [REQ4](../../11-requirements/req4.md) and [REQ5](../../11-requirements/req5.md). Ship delivers exactly the artifact Pack verified, automatically, bound to the Pack receipt and under the consumer's authorization. Whether the destination holds the delivery in staging or makes it available at once is destination policy, declared by the consumer, and the destination governs its own approval: Ship gives none. Confirm independently observes the destination and compares identity, integrity, staging or publication status, dist-tag and availability with what the consumer expects, never owns an approval and never needs a publication to confirm a staged delivery. BOOTS 0.0.1-rc.0 is the first real run of the whole chain, and what each capability learns from it is the point, not only the package.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/G1-ship-gate.md) | There is no Ship. The skill tells an agent when to stop, but no delivery goes through a verified interface. | `kaal-packages ship <pack.json>` delivers exactly the Pack artifact, byte for byte, to one named destination and dist-tag, as the consumer policy releases it (staged or immediate), and only when the verified Pack record, an authorization that binds name, version, integrity, destination and dist-tag, the policy and the evidence of its required protections are all present. A missing or failed prerequisite names itself, and the destination gets nothing. |
| [GAP2](gaps/G2-confirm-delivery.md) | There is no Confirm. Nobody observes what the destination holds. | `kaal-packages confirm <pack.json>` observes the destination on its own, with no local artifact and no local cache, and compares name, version, integrity, dist-tag and staging or publication status with the Pack record and the expected state. It reports confirmed, or unconfirmed naming each discrepancy, a known staged state when publication is expected being one. State the destination does not expose, or cannot be reached, is UNKNOWN as SHARES defines it, never confirmed. |

## Verification

[TC4](../../11-requirements/T4-ship-gate.md) and [TC5](../../11-requirements/T5-confirm-delivery.md) are the enduring Cases of REQ4 and REQ5. They exist as described Cases today and become executable in the DO, beside their requirements, against a local trial destination (a directory) through the installed command only. The change Cases [TC22](gaps/G1-ship-gate.case.test.mjs) for GAP1 and [TC23](gaps/G2-confirm-delivery.case.test.mjs) for GAP2 are executable now and RED until the DO.

Both start from the Pack receipt, the output of `pack`, saved to a file. Ship and Confirm never repack and never read the Pick handoff. TC22 shows that Ship refuses, names the reason and leaves the destination empty for: no authorization, a missing or mismatched consumer policy, another delivery mechanism, missing, failed or out-of-scope protection evidence, an authorization for another name, version, integrity, destination or dist-tag, and an artifact modified after Pack even with a matching authorization. It shows that a matching authorization delivers exactly the Pack bytes as the policy releases them, staged with nothing tagged or immediate with a dist-tag entry, that a policy that does not say is refused, and that a second delivery of the same version is refused and leaves the delivered bytes untouched. The destination's approval is played by the Cases through `11-requirements/fixtures/destination.mjs`, never by a command. TC23 deletes the local artifact first, so Confirm is shown to observe the destination on its own. It confirms a delivery, names a wrong integrity, a wrong dist-tag and a wrong version separately, each without the others (the correct dist-tag is restored before the wrong-version scenario, so each finding is isolated), reads an unreachable destination as UNKNOWN, never confirmed, and shows that a staged delivery is confirmed when staging is expected and a discrepancy, not UNKNOWN, when publication is expected. The statuses come from the SHARES library through `fixtures/shares.mjs`. What Confirm cannot observe is reported as the SHARES contract defines for UNKNOWN. The local disposable policy and protection fixtures only exercise the gate; they are never real publication authorization or evidence, and the decisions Ship takes derive from the Pack receipt, the authorization and the declared policy, never from incidental Git, GitHub or OS machinery (HOSTS abstracts that).

The interface shape (`ship` and `confirm` with `--destination` and `--dist-tag`, a destination directory holding `<name>-<version>.tgz` and `dist-tags.json`, a consumer policy file `{destination, mechanism, release, protections}`, a protection result file `{destination, protection, verified}`, an authorization file `{name, version, integrity, destination, distTag}`) is proposed so the Cases can be executable. The DO may reshape it inside the behavior stated here. The authorization file of the Cases is a trial stand-in. That authorization is authentic, from the Owner and not from an agent, is a product requirement of REQ4, and the mechanism that makes it so remains a CTO decision. These Cases do not weaken it and do not decide it.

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

## Amendment: the common command contract is a block

Kai and the CPO (2026-12-05): command semantics are not restated by consumers. Ship and Confirm report through the SHARES contract (CHG1) and this PLAN only points to it. [BLK1](blocks/BLK1-shares-command-contract.md) states the need and [TC26](blocks/BLK1-shares-command-contract.case.test.mjs) reads the Observer report of the SHARES Cases. It is UNKNOWN without a complete successful observation, never GREEN. This Change is BLOCKED as a whole until BLK1 is GREEN on main, and the DO then consumes the SHARES library with no local exit codes. TC23 takes the status of UNKNOWN from the SHARES library, not from a literal.

## Amendment: the Owner's publication authorization precedes Ship

Kai (2026-12-05): the Owner's publication authorization comes before Ship, and destination approval is a separate act. The authorization of GAP1 is the Owner's explicit authorization of the exact Pack artifact (name, version, integrity), destination and dist-tag, and it exists before Ship is run: Ship refuses without it and never creates, widens or infers one. It authorizes the delivery. It is not the destination's approval, which belongs to the destination and the consumer's policy (a staged delivery may wait for it, an immediate one does not), and Ship gives neither. Confirm verifies that the destination holds the expected state, whatever approval produced it, and never treats the authorization as evidence of that state. The question of how PACKAGES can know an authorization came from the Owner and not from an agent stays open in Decisions for the CTO. This amendment changes no Case: TC22 already refuses a delivery without an authorization that binds the exact artifact, destination and dist-tag, and TC23 already confirms destination state alone.
