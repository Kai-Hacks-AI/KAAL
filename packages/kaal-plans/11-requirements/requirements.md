---
id: REQS
guid: a9493b10-8a2b-482d-86f7-023c0a209fd6
---

# Requirements

Flat, architecture-agnostic. One file each, with `id` and `guid` in its frontmatter.

- [REQ1](REQ1.md) a gap only declares current, target and targets; it has its own change Case; target and change Cases are kept apart.
- [REQ2](REQ2.md) the change Case of an open gap is RED on the current state.
- [REQ3](REQ3.md) a prerequisite only declares its need and role; its Case provides the evidence.
- [REQ4](REQ4.md) a script judges whether a plan is ready (ready or not ready), UNKNOWN is never ready.
- [REQ5](REQ5.md) the planning reference exists and declares planning-content.
- [REQ6](REQ6.md) the reference states what a gap and a block state, as data the checks read.
- [REQ7](REQ7.md) P1 to P3 score the package they are pointed at.
- [REQ8](REQ8.md) the readiness verdict of a plan with nothing to judge is UNKNOWN, never GREEN.
- [REQ9](REQ9.md) a Case points at several targets only in one context (why, what, where, or change) and only in its own package.
- [REQ10](REQ10.md) a Case sits beside every target it verifies; moving it changes no id or guid.
- [REQ11](REQ11.md) a requirement Case tests only through the public interface, never the internals; Skill guidance and review, not a scan.
- [REQ12](REQ12.md) a plan in a Change folder carries its own id and guid, holds no Change identity and no status.
- [REQ13](REQ13.md) the package declares `test:source` and `test:changes`, so a consumer verifies it without knowing its layout.
- [REQ14](REQ14.md) the package ships an `AGENTS.md` that points to the Skill by a link that resolves.
- [REQ15](REQ15.md) the package declares its Skill in the build and lists the built Skill folder in `files`.
- [REQ16](REQ16.md) the `kaal-plans` command answers help with plain text and exit 0.
- [REQ17](REQ17.md) the package declares its consumer `AGENTS.md`, apart from the development one, linking the delivered Skill.
- [REQ18](REQ18.md) the `ready` command speaks the SHARES contract: one result, the exit codes SHARES gives, SHARES as a declared dependency.
- [REQ19](REQ19.md) the `kaal-plans` command is part of the Skill: one source folder, built beside it, named by `bin`.
- [REQ20](REQ20.md) `kaal-plans verify <plan.md>` judges one plan file alone: kind, own id and guid, no Change id, no status; structure only.
- [REQ21](REQ21.md) `kaal-plans verify self` runs the self-check Cases the Skill ships: PASS all ran and passed, FAIL one failed, UNKNOWN evidence incomplete.
- [REQ22](REQ22.md) `kaal-plans verify standard <template>` is UNKNOWN with NO_VERIFIER until PLANS defines a standard plan.
- [NFR1](NFR1.md) declare planning content and judge plan readiness only.

The conformance Cases P1 to P10, TC3, TC4 and TC5 sit beside the requirement they verify. They read the gaps and prerequisites of a package and check them against the planning standard.
