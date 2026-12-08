---
id: CHG5
guid: 9f45d70f-13e2-4cbc-aebb-f3a2d82f31fa
---

# PLAN - HOSTS runs OS-specific Cases and the legacy hosting setup retires

## Why

Owner direction (2026-12-05): HOSTS runs OS-specific test Cases itself, and the old kaal-hosting setup retires, stepwise, slowly and clean. HOSTS is the one operating-system boundary, so what differs between operating systems is decided in HOSTS and shown by HOSTS' own Cases, run on Linux, Windows and macOS. That is also where the cross-platform evidence for CHG4 (`runCommand`) comes from. Nothing is copied from the legacy package.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-says-nothing-about-its-host.md) | HOSTS reports no host fact. The knowledge of what differs by OS lives in legacy kaal-hosting. | REQ8: `kaal-hosts host` reports host facts, each established by trying it. |

## What HOSTS delivers and what it needs

- **Delivered by this Change:** REQ8 and the command. Each fact is `holds`, `does-not-hold` (the trial ran and the host refused it) or `unknown` (the trial could not be carried out), and unknown is never read as either. The first fact is `special-entries`, taken over in spirit from the legacy fact of the same meaning, and it covers both a FIFO and a listening Unix-domain socket, each reported on its own, and the set grows only when a HOSTS Case needs a fact. HOSTS reads no platform name to establish a fact.
- **OS-specific Cases:** a HOSTS Case that holds on one kind of host only (Windows executable lookup, POSIX signals) is added with the Change that needs it, not here, and carries a host condition on a HOSTS fact. It is never scoped by a platform name.
- **Need [N2](needs/N2-host-condition-for-a-case.md) (TESTS):** such a Case is not applicable only where HOSTS established that its fact does not hold, and never GREEN. Where the fact is unknown, the Case is UNKNOWN, so missing evidence cannot silently reduce coverage. TESTS owns the shape of this.
- **Need [N3](needs/N3-hosts-cases-run-on-three-operating-systems.md) (Engineering):** HOSTS' Cases run as one named check per operating system, each retaining its Observer report. Engineering chooses the mechanism.

## Verification

REQ Case TC17 uses the public command only, checks the shape of the report, that `special-entries` names both its parts and combines them (a half-established fact is unknown), and that each part agrees with the Case's own trial on that host. A trial the Case cannot carry out is UNKNOWN for the Case, never a pass. A refusal is recognised only by a named refusal; a disturbed or unclassified failure, or an error message alone, is unknown, and the command's result is UNKNOWN whenever a fact is unknown. Negative Cases run the command with no `mkfifo` (an empty PATH) and with no usable temporary folder. It decides nothing by platform. The change Case TC18 sits beside the gap and tests the delta. Both are RED today. The behavior is the same on three operating systems only when TC17 and the other HOSTS Cases ran on each, which is N3. One run on one OS is not the proof.

## Legacy pieces to retire

Retirement is a WIRE and a deletion, each its own step needing Kai's separate authorization (this PLAN authorizes none), in this order, and nothing retires before the evidence that replaces it exists on all three operating systems.

1. `Hosting (Windows|Linux|macOS)` job in `.github/workflows/ci.yml`, which runs `kaal-guard run --check Hosting`. It retires first, once N3 is green for HOSTS.
2. The host-fact and portability machinery of `packages/kaal-hosting`: `OS_BOUNDARY`, `facts()`, the portability audit and `kaal-hosting-boundary`, and its guide `references/hosts.md`. HOSTS REQ8 replaces the facts.
3. `Acceptance (Windows|macOS)` and `Guard (Windows|macOS)` in `ci.yml`. They run on the OS lane because of GUARDS and acceptance, and they build the legacy Hosting workspace. They retire only when their owners have per-OS evidence of their own through N3's pattern. Not decided here.
4. Root scripts `test:hosting` and `test:hosting:evidence`, `engineering/lanes/hosting.mjs`, and the workspace entry of `packages/kaal-hosting`.
5. The package `packages/kaal-hosting` itself and the compatibility entry `packages/kaal-hosts/00-changes/C1-node-runtime`.

Items 1, 3 and 4 live in Engineering's files, so this PLAN only names them. Engineering and Kai decide each step. The Core, Controls and Guard attempts are out of scope.

## Out of scope

Any OS-specific Case beyond TC17, the nightly three-OS run of the legacy package, and the retirement itself. Ids follow Core's assignment at DO.
