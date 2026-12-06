# PLAN - Generic skill installation with BOOTS

## Intent

An agent in a consumer workspace can find and use a skill shipped by an independently installed package. This supplies [TESTS B3](https://github.com/Kai-Hacks-AI/KAAL/pull/3807).

## Current and target

[BOOTS #3791](https://github.com/Kai-Hacks-AI/KAAL/pull/3791) covers bootstrap and invocation of an independently installed capability. This Change covers the missing installation and discovery interface. BOOTS takes the shipped skill from an installed package, deploys it to the consumer's configured location, and establishes the discovery entry in the consumer's agent instructions. The consumer owns its instructions. Use the same install path for a package that provides no init command.

## Test Case

Install BOOTS and an unrelated package fixture containing a valid Agent Skill with a runnable script and no package-specific installer. Use BOOTS to deploy it into a clean consumer. Start from that consumer's agent instructions, follow the registered path and run the installed skill's command successfully. Repeat installation and verify it resolves to the same skill and does not duplicate its discovery entry.

## Scope

Generic skill installation and discovery. The fixture establishes the supplier behavior. TESTS adoption and its real Engineering discovery evidence follow on `main`.
