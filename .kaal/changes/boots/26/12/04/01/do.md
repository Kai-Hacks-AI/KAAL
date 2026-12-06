# DO - Install and discover a generic Skill

[BOOTS C1](../../../../../../../packages/kaal-boots/02-changes/C1/plan.md) adds an installation entry point to BOOTS. The consumer names the installed npm package, Skill, deployment directory and agent instructions. BOOTS copies the shipped Skill and registers a relative link while preserving the consumer's instructions.

[TC1](../../../../../../../packages/kaal-boots/11-requirements/test-cases/TC1-install-and-discover.test.mjs) verifies supplier readiness for B3. It installs independent tarballs offline, follows discovery from the instructions and runs the fixture Skill. Repeating installation leaves the same deployment and one link.
