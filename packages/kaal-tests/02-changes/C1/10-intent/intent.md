---
id: INT1
guid: c7230f8e-5df7-4b53-9ad4-43c8dcdad5e3
---

# TESTS = Tracing Enabled Smart Testing System

- **T**racing: every Case names the targets it verifies by guid, so a Case knows what it tests.
- **E**nabled: the tracer reads that frontmatter without running the Case, and any ordinary test file is still observed.
- **S**mart: it knows what it did not observe. An incomplete run is never a pass, and nothing is invented.
- **T**esting: it observes only, as GREEN, RED or UNKNOWN. Facts, not verdicts.
- **S**ystem: the report and the trace are one contract a Judge takes as data. Nothing imports kaal-tests.

An agent that runs a test in a consumer's repository gets a trustworthy account of what happened: which tests ran, what each did, and whether the run is complete. kaal-tests observes; it never judges, and nothing is invented.

**Verified by:** a clean consumer's agent, guided by the Skill, runs a test file and reports the observation without calling an incomplete or UNKNOWN run a pass.
