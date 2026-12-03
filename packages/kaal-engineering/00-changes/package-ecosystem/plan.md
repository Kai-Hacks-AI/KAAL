# PLAN — Minimum KAAL package ecosystem

## From

Core owns `kaal`. Engineering currently invokes legacy `@kaihacksai/kaal-guard` with declarations under `.kaal/config/guard/`. `@kaihacksai/kaal-controls` is a private workspace at 0.0.1 with existing Controls semantics and consumers. `kaal-testing` also exists. Preserve these code paths, interfaces, checks and legacy declarations while the successor is proven.

## To

| Package | Why | What | Where | Package Case |
| --- | --- | --- | --- | --- |
| `@kaihacksai/kaal-tests` | Observe a condition | Execute one consumer test and return its verdict | `.kaal/tests/` | Install alone, initialize twice, then observe fixture pass and fail |
| `@kaihacksai/kaal-controls` | Evaluate compliance | Execute one control that can call a test | `.kaal/controls/` | Install alone and propagate a fixture test's verdict through a fixture control |
| `@kaihacksai/kaal-guards` | Apply a configured control at an enforcement surface | Load one control from `.kaal/config/guard.json` and propagate its verdict | `.kaal/guards/` and consumer-owned configuration | Install alone and observe pass, fail and missing or invalid configuration using a fixture control |

Use one package cycle at a time: **Tests first**, then **Controls**, then **Guards and Engineering's composed check**. For each package, approve its narrow PLAN, implement and verify an independent packed install, review the evidence, and record in ACT what to keep, simplify or change before starting the next package. Only Tests enters DO after the first approval. Cross-package composition is exercised once all three have passed their own checks. Package trials can use local tarballs and need no registry publication.

All three npm identities start at `0.0.1-rc.0` for this release. Each includes the minimum Why, What, Where, a package verification Case, AGENTS.md, SKILL.md, one operational executable and an explicit npm manifest. Each artifact installs and verifies independently. The packages declare zero dependencies on one another. For Controls, propose using the same workspace and npm identity. Preserve its internal paths, existing callers and required workspace checks. Its own PLAN must explicitly revise the Cases that pin privacy and version if the RC is made publishable. Keep the packed payload to the files the minimal contract and existing shipped behavior require. Leave source code in place for existing repository callers.

### Commands and Core challenge

Propose `kaal tests`, `kaal controls` and `kaal guards`, each with `init`. Initialize explicitly from the consumer root, with no npm lifecycle installation. Each init deploys only that capability's files to its own subtree, reports conflicts, and leaves consumer files and the other capability installations intact. Test reruns and interrupted installation recovery. Each package also exposes its own uniquely named npm executable for independent use.

Prefer a narrow Core dispatch to locally installed, explicitly named package bins with unchanged arguments and exit status, without registry fallback. Evaluate a minimum Core package as a separate launcher option at PLAN review. It must remain optional for the package executables, have an explicit identity and sole ownership of its command in any installation, and prove that existing Core code, CLI commands and installed consumer workflows remain available during coexistence. Compare both options against the same no-collision and compatibility Cases. Keep legacy Core and Guard in place during this change.

### Engineering acceptance

Engineering owns the first operational control and test because the expected deployment and choices of trigger are Engineering policy. Its `.kaal/config/guard.json` names exactly one control, which invokes one test that checks an independently pinned expected installation footprint against installed files. Reuse KAAL Foundation for SHA-256 if content comparison uses that digest and Hosting for host operations per repository policy. A trusted baseline lives outside the installation under test. Exercise an intact installation, a removed check artifact, and changed bytes. Return 0 for pass, 1 for observed noncompliance and 2 when the check cannot run or judge. Every adapter preserves the exit status.

Run the guard manually from the consumer root with `kaal guards` or the standalone `kaal-guards` executable. A Git hook, CI and Cron use the same guard invocation and verdict contract. Demonstrate a clean installation and a failing one through the manual command and each adapter. Missing guard entry point must produce a nonzero result from a caller outside the installed guard. A replaced guard can falsely return success and a removed hook or disabled schedule can prevent invocation entirely. CI enforcement must resolve trusted caller code and expected policy from the protected baseline independently of candidate files. Local hook and Cron results depend on the caller and scheduler remaining under trusted control. Document what was actually observed at each surface.

### Packaging and delivery

KHAI-CVI provides the distribution precedent: scoped standalone npm identity, explicit tarball contents, repository-directory metadata, clean consumer install and a `next` prerelease channel alongside `latest`. Use KAAL's own release verification and approval route for exact tested bytes and registry acceptance. The initial local evidence comes from independently packed tarballs. Owner approval controls first publication and any subsequent npm promotion. Preserve legacy Guard and Testing. Ship adapter source in the owning Change and use separate WIRE delivery for active hook and workflow paths.

## Verified by

The parked baseline Case beside this PLAN is intentionally RED against the current tree. DO must additionally prove fresh packed consumption, independent and repeatable init, unchanged legacy behavior, and the composed verdict tests above. Review each package's observed results before its ACT. Use those findings to shape the next package PLAN. Treat this umbrella PLAN as the sequence and end-to-end acceptance target.

## Validated by

Owner/CPO approval of PLAN before DO, especially the Controls identity and minimum Core decision. Validate the observed outcome before ACT. Release separately through the existing governance.
