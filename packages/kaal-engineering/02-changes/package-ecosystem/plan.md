# PLAN — First kaal-tests release candidate

## Why

Give an agent one independently installable way to run a repository test and receive its verdict. Use this first RC to learn which packaging and installation steps Controls will need.

## What

Ship `@kaihacksai/kaal-tests@0.0.1-rc.0` for Node 24, with zero dependencies. The npm command `kaal-tests init` explicitly deploys the skill from the consumer root. `kaal-tests run <test-file>` runs one consumer-supplied Node test without a shell. Return 0 for pass, 1 for observed failure, and 2 when the command cannot obtain a verdict. The deployed script supports the same run command. Repeating init preserves identical files and reports conflicts while preserving changed files.

## Where

```text
packages/kaal-tests/
├── package.json
├── README.md
├── AGENTS.md
├── LICENSE
├── skills/
│   └── kaal-tests/
│       ├── SKILL.md
│       └── scripts/
│           └── kaal-tests.mts
└── test/
    ├── verify.mts
    └── verify.json
```

The manifest points its npm bin at `skills/kaal-tests/scripts/kaal-tests.mts`. Node 24 runs it directly. AGENTS.md tells an agent how to locate the deployed skill. Init places the skill and script at `.kaal/skills/kaal-tests/` with their relative paths preserved. The consumer owns its operational test files. The npm allowlist includes AGENTS.md, the skill and script, and the two verification files. npm also includes the manifest, README and license.

## Test Case

**A clean consumer installs, initializes and uses the Tests skill.** Pack the scoped RC and independently install the tarball in a clean consumer. Run the package verifier and require the one Case declared in `test/verify.json` in the KAAL release verdict. The Case runs init twice, compares deployed bytes, then changes the deployed skill and confirms init reports the conflict and preserves the edit. In a clean deployment, follow the agent guidance to the deployed script and observe exits 0 and 1 on temporary passing and failing fixtures and exit 2 on a missing fixture. Observe the same verdicts through the npm bin. Inspect the tarball inventory and exercise install with lifecycle scripts disabled. Temporary fixtures stay out of the tarball. Record whether the deployed skill is actually discoverable from the consumer's agent entry point.

The parked baseline in this PLAN observes that the RC manifest is absent. DO adds the installed behavior Case and records its observed results.

## npmjs approach

KHAI-CVI is the distribution precedent: scoped standalone npm identity, explicit packed contents and repository-directory metadata, clean consumer install, and a `next` prerelease channel. Use the same distribution pattern for this first RC and KAAL's own release verification and approval route.

1. Produce one candidate tarball and verify the installed artifact. Record its inventory, digest and npm integrity.
2. Check that the exact scoped name and version are available. For first publication, the Owner uses the KAAL-approved bootstrap path to publish the tested bytes with the `next` tag. Verify the release route can set `next` on first publication before authorizing it. Treat `latest` as a separate promotion decision.
3. After approved publication, install `@kaihacksai/kaal-tests@0.0.1-rc.0` from npmjs in a fresh consumer. Check the registry bytes and integrity against the tested tarball, confirm `next` resolves to the RC, and rerun installed verification.

## Review and learning

Owner/CPO validates this PLAN before DO. After CHECK, record in ACT what the first tarball, agent discovery and init trial showed. Start the Controls PLAN after this review. `kaal tests` through Core, Controls, Guards, and Engineering's composed self-protection check are later slices. This PLAN seeks no merge, promotion or publication authority.
