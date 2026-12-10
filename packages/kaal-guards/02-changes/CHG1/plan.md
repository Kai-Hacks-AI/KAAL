# PLAN - kaal-guards CHG1: a protection register that traces a check to its protection points

## Intent

GUARDS makes protection discoverable: where a protection applies, what it protects, which checks it uses (tests, controls or custom checks) and whether it is declared, wired, active and demonstrated (four separate facts; active and demonstrated stay UNKNOWN without evidence), and for any check, which protection points use it, answered from files without opening every workflow. See [INT1](10-intent/intent.md). GUARDS stands alone and reports facts; it never judges, never classifies controls (preventive, detective, corrective, directive belong to controls, not to GUARDS) and is never a mandatory intermediary. This is the GUARDS part of the first integrated assurance demonstration, the narrow BUG2 hotfix journey with Engineering as consumer (see #4152, section H).

## Roles

TESTS verifies and observes, CONTROLS checks evidence against criteria, GUARDS protects and makes protection discoverable, Engineering owns consumer policy and all wiring. In the hotfix journey Engineering declares the protection points of admission into `hotfixing` and of exit into main in its own `guards.json`; GUARDS lists them, says which check each uses and which are active, and traces a check back. Creating `hotfixing`, the workflow and the ruleset stays Engineering's, each on Kai's own go. Existing protections stay until replacements are proven.

## Current and target

Current: no `kaal-guards` package on main. The legacy `kaal-guard` enforces through its own configuration and cannot answer these questions from files. Target: `kaal-guards register` and `kaal-guards trace <check>` over `guards.json` declarations, plus mandatory standalone help, as the requirements state.

- [10-intent](10-intent/intent.md)
- [11-requirements](11-requirements/requirements.md): REQ1 to REQ7 and NFR1 to NFR2
- [gaps/](gaps/): GAP1 to GAP7, one per requirement, current (main) against target; no status in any file

## Verification

Target Cases TC1 to TC9 in [test-cases](11-requirements/test-cases/) verify the requirements through the public command only, on fixture workspaces. They are executable and RED now because the package does not exist. A gap is open while a Case for its target is RED. Every word and exit code comes from the SHARES library; GUARDS restates none of it.

## Suppliers

SHARES (on main) owns the common result and exit codes; HOSTS owns OS-specific execution, Git and GitHub. GUARDS may depend on those two only, as a bundled dependency from the verified local tarball until npmjs, and implements none of their work. The live state of a ruleset or workflow on the platform is not read by this Change; it would come through HOSTS and is reported UNKNOWN until then. No new blocks are declared.

No peer dependency (Kai, D2 on #4152): GUARDS has no development or runtime dependency on CONTROLS, DETECTS or TESTS, and none of them depends on GUARDS; only SHARES and HOSTS are common. Check references in the register stay opaque, so a CONTROLS check, a TESTS verification and a DETECTS detection are all addressable without importing any of them. Engineering composes the capabilities through their public contracts, and GUARDS delivers value on its own and more in composition. The BUG2 hotfix journey is the first shared consumer scenario, alongside TESTS. This is a release objective for 0.0.1-rc.0 (next) only: no DO, WIRE, ruleset or publication is authorized. `protect <subject>` remains a later CHG2.

## Name in GitHub

When wired, the workflow is named exactly `KAAL guards` and each job has an explicit, unique name of the form `protect <name>` (Engineering's CI naming policy, CHG9): the job name carries no `KAAL` and no ` - `, and rulesets require job names only. This Change only records the policy; the exact `<name>` is chosen at WIRE, and the workflow carries the `KAAL guards` name only when the actual runner is `kaal-guards`.

## Relation to earlier GUARDS work

An earlier PLAN on collector `kaal/engineering/kaal-guards-c1` (#3983 and #3994: `kaal-guards protect <subject>`, running declared safeguards) was CPO-approved but never promoted. This Change starts fresh on its own collector. The protect command is a separate, later increment (CHG2) that reuses the `guards.json` declarations of this register; it is not part of this Change.

## Release readiness

[14-operations/release-readiness.md](../../14-operations/release-readiness.md) tracks the path to `0.0.1-rc.0`.

## Scope

PLAN only. No WIRE, activation, ruleset, permission, publication, creation of `hotfixing`, or change to a legacy protection. The `guards.json` field names and the output shape are DO decisions inside the behavior the requirements state; the Cases use a placeholder shape stated in `support.ts`.
