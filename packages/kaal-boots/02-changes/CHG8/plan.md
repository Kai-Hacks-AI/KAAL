# PLAN CHG8 - KAAL BOOTS adopts the SHARES command contract

## Intent

Every KAAL capability speaks one command contract, which SHARES owns. BOOTS adopts it: it does not define exit codes, a result shape or a help convention of its own.

## Current and target

The external evaluation of the packed rc.0 tarballs (RH2, run 261205-02, #4086; the Owner authorized the follow-up) found BOOTS failing four of five SHARES conformance checks, with the bundled-dependency check UNKNOWN. In the evidence BOOTS prints a bare workspace-relative path on success, plain text on error, exits 1 for every error including misuse, answers help with a handwritten text that omits the exit-code and result contract, never references SHARES in its README, AGENTS.md or Skill, and does not depend on it.

Target, as SHARES defines it. `init` and `install` print exactly one `kaal-shares/result@1` line. Success is PASS with exit 0 and the written path in `detail`. A refusal on a finding is FAIL with exit 1. Misuse and execution problems are ERROR with exit 3. `kaal help`, `--help`, `-h` and bare `kaal` are answered through the SHARES help convention with exit 0. BOOTS consumes `@kaihacksai/kaal-shares` as a bundled dependency from the verified local tarball, the pattern the Owner decided and PACKAGES documents (`packages/kaal-packages/14-operations/shares-dependency.md`), and its documents point to SHARES without restating the contract.

## Reconciliation with existing Changes

- CHG7 (help, on main): REQ8 and TC15 stay, with two amendments here. REQ8 no longer calls the help "BOOTS' own" as a whole: BOOTS owns its command descriptions and SHARES owns the common convention, which REQ10 states (Owner verdict on the promotion, 6 Dec). Second, an unknown command now reports through the SHARES result (ERROR, exit 3) and still points to `kaal help`. This was the "SHARES alignment later" that CHG7 named.
- C5 (registry, on collector `kaal/engineering/kaal-boots-registry`, outside rc.0): `kaal list --json` is a query, and `init <package>`, `place` and the registry commands adopt the contract in a follow-up once the registry and this Change are both on main. C5 stays as it is.
- CHG6 (dispatch): its BLK2 (SHARES contract) is the same supplier need. CHG6 stays blocked and is not changed here.

## Test Case

RED Cases, all through the packaged BOOTS built by PACKAGES, using only SHARES' own `check` command to judge conformance:

- TC17 (REQ9): a successful `init` and a successful `install`, a repeat included, each print one result line, PASS, exit 0, path in `detail`, accepted by the SHARES check with its exit code.
- TC18 (REQ9): a refused `init` over a different CASE standard and an `install` of a Skill the package does not ship are FAIL exit 1. `install` without arguments, an unknown command and surplus arguments are ERROR exit 3 with a diagnostic. Each is one line accepted by the SHARES check.
- TC19 (REQ10): the four help invocations exit 0 with identical text that names `init` and `install` and carries the SHARES exit-code and result contract.
- TC20 (REQ10): BOOTS declares and bundles `@kaihacksai/kaal-shares`, and the bundled copy in the packed tarball is identical, byte for byte, to the verified tarball the source lockfile resolves in `vendor/` (identity, not presence). The Case follows the lockfile, so it holds with the plain-version delivered manifest that PACKAGES CHG13 produces and does not require `file:` in the delivered manifest. README, AGENTS.md and the Skill point to it without restating the exit codes.
- TC23 (REQ11): the Skill's agent-facing command and output contract changes, so the amended Skill is rehearsed with an agent. A run recorded under `20-learnings/rehearsals/` names the digest of the Skill BOOTS ships, as SHARES' rehearsal does (sorted paths and contents, until PACKAGES' digest contract is used). GUIDES owns eval definitions; the rehearsal is the DO's evidence, recorded in this package.
- Amended: TC1 reads the installed path from the result's `detail`, and TC15 expects the ERROR result for an unknown command (REQ8 reworded). They are RED until the DO.

Node 24 is the supported runtime and the only one the Cases are run on, so no finding here is runtime-dependent.

## Scope

PLAN only. Not here: the registry commands (C5), dispatch (CHG6), a changed rc.0 promotion sequence, any WIRE or publication. The evaluation findings do not become a release gate. The DO adds the bundled tarball under `vendor/` through PACKAGES' Pick and Pack (SHARES' tarball is produced by its own build), adapts `13-source/kaal.ts`, and updates the README, AGENTS.md and Skill, and runs the rehearsal of the amended Skill (REQ11).

## Blocks

- [blocks/](blocks/): BLK1 SHARES exit codes and result envelope (supplier Cases TC301 `d1bc0005-e98c-4c74-9c0c-e89f28c4cc50` and TC302 `2380de1b-e90c-4dbf-bbf2-f761082c26be`), BLK2 the SHARES help convention (TC308 `1ee08847-558a-4328-ad90-83e79bc1dc1e`). Each block is a dumb need with its change-only Case beside it (TC21, TC22), which reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in. A block is met only when that report shows GREEN, succeeded and complete; missing or unusable evidence is UNKNOWN, never GREEN.

Beyond the blocks, every BOOTS Case builds BOOTS through PACKAGES, and Pick of PACKAGES currently fails on main with a kaal-shares `file:` spec mismatch (reported to the PACKAGES thread). The DO cannot show GREEN before that is fixed.

## Status: CLOSED

CHG8 is closed (DO #4149, ACT #4179). Its change-only block Cases (TC21, TC22) and the block files BLK1 and BLK2 were retired with it, because a change Case dies with its Change. The supplier Cases it read stay in SHARES (TC301, TC302, TC308). The record below is how the Change was planned.

## Status when planned: BLOCKED

The DO does not start until TC21 and TC22 are GREEN against SHARES on main, which UNKNOWN and RED both prevent.
